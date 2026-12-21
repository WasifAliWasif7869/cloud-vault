# CloudVault — Self-Hosted Deployment

This guide deploys the whole of CloudVault on **one home PC** (Ubuntu Server) and makes it reachable from the internet through a **small cloud VM acting as a relay**. It also sets up automatic restarts and a CI/CD pipeline that deploys every push to `main` and rolls back if the new version is unhealthy.

For what each service does, see [ARCHITECTURE.md](ARCHITECTURE.md). For local development, see [INSTALLATION.md](INSTALLATION.md).

---

## 0. The big picture

```mermaid
flowchart LR
    users(("Users"))
    subgraph Relay["Relay VM (public IP)"]
        fw["iptables port forwarding<br/>TCP 80, 443, 4200–4209<br/>TCP+UDP 40000–40049"]
    end
    subgraph Home["Home PC (behind CGNAT)"]
        caddy["Caddy :443<br/>HTTPS"]
        web["web :3000"]
        admin["admin :3001"]
        api["backend :4000"]
        workers["embed-worker · media-worker"]
        data[("mongo · redis · qdrant")]
        rbi["rbi-worker ×N"]
    end
    cf["Cloudflare<br/>DNS · R2 · cdn-worker"]
    modal["Modal GPUs"]
    gh["GitHub Actions"]

    users --> fw
    fw == "WireGuard tunnel" ==> caddy
    fw == "WireGuard tunnel" ==> rbi
    caddy --> web & admin & api
    api --> data & rbi
    workers --> data
    users --> cf
    api --> cf & modal
    gh -- "SSH via relay (deploy key)" --> fw
```

**Why a relay?** A home connection behind CGNAT can't accept incoming connections: the ISP shares one public IP between many customers, so nothing from outside can reach your PC. The home PC instead _dials out_ to the relay VM over WireGuard and keeps that tunnel open. The relay forwards public traffic down the tunnel.

**Why not Cloudflare Tunnel?** It can't carry the remote browser's WebRTC UDP media, and from some Pakistani ISPs it routes through Singapore (~200 ms round trip to a home server) while a Dubai relay is ~100 ms.

**The relay does almost nothing.** WireGuard runs in the kernel and forwarding is plain firewall rules. A 1 GB / 1/8 OCPU Always Free VM is plenty. The real limits are the home **upload speed** (each remote-browser session streams ~2–3 Mbps) and the home PC's **RAM**.

### Placeholders used in this guide

| Placeholder      | Meaning                                | Example        |
| ---------------- | -------------------------------------- | -------------- |
| `<RELAY_IP>`     | Public IP of the relay VM              | `203.0.113.10` |
| `<RELAY_IFACE>`  | Relay's network interface (`ip -br a`) | `ens3`         |
| `yourdomain.com` | Your domain, managed in Cloudflare     | —              |
| `<USER>`         | Your Linux user on the home PC         | `cloudvault`   |

---

## 1. DNS (Cloudflare)

Create these **A records → `<RELAY_IP>`** with the proxy **off (grey cloud)**. An orange cloud would send traffic through Cloudflare's edge first, adding latency, and Cloudflare can't proxy the remote browser's ports anyway.

| Record                 | Serves                  |
| ---------------------- | ----------------------- |
| `app.yourdomain.com`   | User portal (web)       |
| `admin.yourdomain.com` | Admin portal            |
| `api.yourdomain.com`   | Backend API + Socket.IO |

`media.yourdomain.com` is attached to the CDN worker in [§8](#8-cloudflare-cdn-worker-and-modal) and stays proxied (orange) — it is served by Cloudflare itself, not your PC.

---

## 2. Prepare the home PC

1. Install **Ubuntu Server 24.04 LTS** (minimal, enable OpenSSH, no desktop — a desktop wastes ~1 GB RAM).
2. **BIOS:** set _Restore on AC power loss_ → **Power On**, so the PC boots by itself after load-shedding. Put it on a UPS.
3. **Router:** reserve a fixed LAN IP for the PC (DHCP reservation), e.g. `192.168.1.50`.
4. Base packages, Docker, and swap:

```sh
sudo apt update && sudo apt -y upgrade
sudo apt -y install wireguard iptables-persistent unattended-upgrades git curl jq
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER        # log out and back in after this

sudo fallocate -l 4G /swapfile && sudo chmod 600 /swapfile
sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

Swap is a safety net: if RAM briefly runs out, the system slows down instead of the kernel killing a container.

5. **Docker log rotation** — without it, container logs grow until the disk is full. Create `/etc/docker/daemon.json`:

```json
{
  "log-driver": "json-file",
  "log-opts": { "max-size": "20m", "max-file": "5" }
}
```

```sh
sudo systemctl restart docker
sudo systemctl enable docker containerd
```

6. Automatic security updates: `sudo dpkg-reconfigure -plow unattended-upgrades` → **Yes**.

---

## 3. WireGuard tunnel

### 3.1 Keys (run on **both** machines)

```sh
wg genkey | sudo tee /etc/wireguard/private.key | wg pubkey | sudo tee /etc/wireguard/public.key
sudo chmod 600 /etc/wireguard/private.key
```

Each side needs its own private key and the _other_ side's public key. Private keys never leave their machine.

The command prints one line, about 44 characters ending in `=` — that is this machine's **public** key. Both keys are saved as files; show them any time with:

```sh
sudo cat /etc/wireguard/private.key   # this machine's private key
sudo cat /etc/wireguard/public.key    # this machine's public key
```

In `wg0.conf`, paste the key **text itself**, not the file path:

| Placeholder             | Where to get it                                       |
| ----------------------- | ----------------------------------------------------- |
| `<relay private.key>`   | On the relay: `sudo cat /etc/wireguard/private.key`   |
| `<relay public.key>`    | On the relay: `sudo cat /etc/wireguard/public.key`    |
| `<home PC private.key>` | On the home PC: `sudo cat /etc/wireguard/private.key` |
| `<home PC public.key>`  | On the home PC: `sudo cat /etc/wireguard/public.key`  |

So the relay's `wg0.conf` gets the relay's private key and the home PC's public key, and the home PC's `wg0.conf` gets the home PC's private key and the relay's public key. A config line looks like `PrivateKey = yAnz5TF+lXXJte14tji3zlMNq+hd2rYUIgJBgB3fBmk=` — no `<>` brackets, no quotes.

### 3.2 Relay VM

`/etc/wireguard/wg0.conf`:

```ini
[Interface]
Address = 10.8.0.1/24
ListenPort = 51820
PrivateKey = <relay private.key>

[Peer]
PublicKey = <home PC public.key>
AllowedIPs = 10.8.0.2/32
```

Enable forwarding and the port-forward rules (replace `ens3` with `<RELAY_IFACE>`):

```sh
echo 'net.ipv4.ip_forward=1' | sudo tee /etc/sysctl.d/99-relay.conf
sudo sysctl --system

sudo iptables -I INPUT 1 -p udp --dport 51820 -j ACCEPT
sudo iptables -I FORWARD 1 -i ens3 -o wg0 -j ACCEPT
sudo iptables -I FORWARD 1 -i wg0 -o ens3 -j ACCEPT

sudo iptables -t nat -A PREROUTING -i ens3 -p tcp -m multiport \
  --dports 80,443,4200:4209,40000:40049 -j DNAT --to-destination 10.8.0.2
sudo iptables -t nat -A PREROUTING -i ens3 -p udp --dport 40000:40049 \
  -j DNAT --to-destination 10.8.0.2

sudo netfilter-persistent save
sudo systemctl enable --now wg-quick@wg0
```

What these do:

| Rule                       | Purpose                                                                                                                                                 |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `INPUT … 51820`            | Lets the home PC's WireGuard connect to the relay                                                                                                       |
| `FORWARD … -I … 1`         | Allows packets to pass between the internet and the tunnel. Inserted at position 1 because Oracle's Ubuntu images end the FORWARD chain with a `REJECT` |
| `DNAT 80,443`              | Website, API and Let's Encrypt certificate checks                                                                                                       |
| `DNAT 4200:4209`           | Remote-browser input sockets (one port per container)                                                                                                   |
| `DNAT 40000:40049` TCP+UDP | Remote-browser video (WebRTC), 10 ports per container                                                                                                   |

There is deliberately **no MASQUERADE** rule, so the home PC sees each visitor's real IP (rate limiting and location lookups keep working).

**Cloud firewall:** in the VM provider's firewall (Oracle: _VCN → Security List → Ingress rules_), allow:

| Protocol | Ports                           |
| -------- | ------------------------------- |
| UDP      | 51820                           |
| TCP      | 80, 443, 4200–4209, 40000–40049 |
| UDP      | 40000–40049                     |

### 3.3 Home PC

`/etc/wireguard/wg0.conf`:

```ini
[Interface]
Address = 10.8.0.2/24
PrivateKey = <home PC private.key>
Table = off
PostUp = sysctl -w net.ipv4.conf.all.src_valid_mark=1
PostUp = ip rule add fwmark 0x51 table 51820 priority 100
PostUp = ip route add default dev wg0 table 51820
PostUp = iptables -t mangle -A PREROUTING -i wg0 -j CONNMARK --set-mark 0x51
PostUp = iptables -t mangle -A PREROUTING ! -i wg0 -j CONNMARK --restore-mark
PostUp = iptables -t mangle -A OUTPUT -j CONNMARK --restore-mark
PostDown = ip rule del fwmark 0x51 table 51820 priority 100
PostDown = iptables -t mangle -D PREROUTING -i wg0 -j CONNMARK --set-mark 0x51
PostDown = iptables -t mangle -D PREROUTING ! -i wg0 -j CONNMARK --restore-mark
PostDown = iptables -t mangle -D OUTPUT -j CONNMARK --restore-mark

[Peer]
PublicKey = <relay public.key>
Endpoint = <RELAY_IP>:51820
AllowedIPs = 0.0.0.0/0
PersistentKeepalive = 25
```

```sh
sudo systemctl enable --now wg-quick@wg0
ping -c 3 10.8.0.1          # should reply
sudo wg show                # "latest handshake" should be seconds ago
```

How it works:

- **`Table = off`** stops WireGuard from routing _all_ of the PC's traffic through the relay. Your normal internet use, Docker image pulls and API calls to Stripe/OpenRouter go out directly from home.
- **The `CONNMARK` lines** tag every connection that _arrived_ through the tunnel, and **the `ip rule`** sends packets with that tag back through the tunnel. Without this, replies would leave through your home router, the visitor would get them from the wrong IP, and connections would fail. It also covers replies from Docker containers. The tag is only restored on packets that did _not_ arrive through the tunnel (`! -i wg0`): otherwise incoming packets for a container would carry it too and be routed straight back into the tunnel instead of to Docker.
- **`PersistentKeepalive = 25`** sends a tiny packet every 25 s so the ISP's CGNAT doesn't forget the tunnel.

Test from any outside machine (e.g. a phone on mobile data) once Caddy is up in §7: `https://api.yourdomain.com` should respond.

---

## 4. Get the code and configure `.env`

```sh
git clone https://github.com/<you>/cloud-vault.git ~/cloud-vault
cd ~/cloud-vault
cp apps/api/.env.example apps/api/.env
nano apps/api/.env
```

Fill in every key as in [INSTALLATION.md §3](INSTALLATION.md) (R2, Stripe, Resend, Google, Groq, OpenRouter, Modal…). Then set the production values:

```dotenv
NODE_ENV=production
BASE_URL=https://api.yourdomain.com
FRONTEND_BASE_URL=https://app.yourdomain.com
ADMIN_APP_URL=https://admin.yourdomain.com
ALLOWED_ORIGINS=https://app.yourdomain.com,https://admin.yourdomain.com
SESSION_COOKIE_DOMAIN=.yourdomain.com
MEDIA_CDN_URL=https://media.yourdomain.com
TRUST_PROXY=1

COMPUTE_BACKEND=modal
IS_GPU_MACHINE=false

MEDIASOUP_ANNOUNCED_IP=<RELAY_IP>
RBI_PUBLIC_INPUT_URL=wss://api.yourdomain.com/rbi/{port}/input
RBI_BROWSER_CHANNEL=chrome
RBI_MAX_CONTAINERS=2

COMPOSE_FILE=docker-compose.yml:docker-compose.prod.yml
COMPOSE_PROFILES=frontend
DOCKER_GID=<stat -c %g /var/run/docker.sock>
EMBED_WORKER_CPUS=1.5
```

| Setting                             | Why                                                                                                                           |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `TRUST_PROXY=1`                     | Trust exactly one proxy (Caddy) for the visitor's IP. `true` would trust any `X-Forwarded-For` header a client sends          |
| `SESSION_COOKIE_DOMAIN`             | Shares the login cookie between `app.`, `api.` and `media.`                                                                   |
| `COMPUTE_BACKEND=modal`             | Embeddings and video transcoding run on Modal, not the PC — saves 2–3 GB RAM and a lot of CPU                                 |
| `MEDIASOUP_ANNOUNCED_IP`            | The address browsers send remote-browser video to — the relay, not your home IP                                               |
| `RBI_PUBLIC_INPUT_URL`              | Secure (`wss://`) address for remote-browser mouse and keyboard input, routed by Caddy (§7). An HTTPS page can't open `ws://` |
| `RBI_MAX_CONTAINERS=2`              | What 8 GB RAM and ~7 Mbps upload can sustain (see [§11](#11-capacity))                                                        |
| `COMPOSE_FILE` / `COMPOSE_PROFILES` | Makes a plain `docker compose …` include the production overrides (§5) and the web/admin services, so you never forget a flag |
| `DOCKER_GID`                        | Group that owns the Docker socket, so the backend can start remote-browser containers                                         |
| `EMBED_WORKER_CPUS`                 | CPU cores for the embed worker; Docker refuses to start it if this exceeds the machine's cores                                |

Generate secrets with `openssl rand -hex 32` (`RBI_WORKER_SECRET`, `CDN_SECRET`, …).

**Third-party dashboards:**

- **Google Cloud Console → OAuth client:** add the redirect URI `https://api.yourdomain.com/api/v1/auth/google/callback` and the origin `https://app.yourdomain.com`.
- **Stripe → Webhooks:** endpoint `https://api.yourdomain.com/api/v1/webhooks/stripe`; copy its `whsec_…` into `STRIPE_WEBHOOK_SECRET`.
- **Resend:** verify your domain so emails come from it.

---

## 5. Production overrides (auto-restart and self-healing)

Docker's `restart: unless-stopped` (already in `docker-compose.yml`) restarts a container that **crashes**. It does _not_ restart one that is still running but **hung** (unhealthy). This override adds health checks to the frontends and an `autoheal` container that restarts anything that turns unhealthy.

The override is committed as `apps/api/docker-compose.prod.yml`. `COMPOSE_FILE` in `.env` (§4) makes every `docker compose` command use it. It:

- adds an `autoheal` container that restarts any container labelled `autoheal` once it turns unhealthy;
- labels the backend, web and admin for it, and gives web and admin health checks;
- adds the Docker socket's group (`DOCKER_GID`) to the backend;
- caps the embed worker at `EMBED_WORKER_CPUS` cores.

The backend image already has a `HEALTHCHECK` in its Dockerfile. Mongo, Redis and Qdrant have health checks in `docker-compose.yml`; they recover by restarting on crash, and the backend waits for them on start.

---

## 6. Build and start

Build first, while nothing else is running — Next.js builds are memory-hungry and an 8 GB machine is tight if the stack is up at the same time.

```sh
cd ~/cloud-vault/apps/api
docker compose --profile worker-image build rbi-worker
docker compose build
docker compose up -d
docker compose ps          # every service should become "healthy" / "running"
```

This starts mongo, redis, qdrant, backend, embed-worker, media-worker, web, admin and autoheal. Remote-browser containers are launched on demand by the backend, one per user.

**After a reboot** Docker starts every container with a restart policy by itself — there is nothing else to run.

---

## 7. HTTPS with Caddy (on the home PC)

```sh
sudo apt -y install caddy
```

`/etc/caddy/Caddyfile`:

```
app.yourdomain.com {
	encode zstd gzip
	reverse_proxy localhost:3000
}

admin.yourdomain.com {
	encode zstd gzip
	reverse_proxy localhost:3001
}

api.yourdomain.com {
	@rbiInput path_regexp rbi ^/rbi/(420[0-9])/input$
	handle @rbiInput {
		rewrite * /input?{query}
		reverse_proxy localhost:{re.rbi.1}
	}

	handle {
		reverse_proxy localhost:4000
	}
}
```

The `@rbiInput` route carries remote-browser input: `wss://api.yourdomain.com/rbi/4200/input` goes to the container listening on local port 4200. The pattern only accepts ports 4200–4209, so it can't be used to reach anything else on the machine.

```sh
sudo systemctl reload caddy
sudo systemctl enable caddy
journalctl -u caddy -f        # watch it obtain certificates
```

Caddy obtains and renews Let's Encrypt certificates automatically (Let's Encrypt reaches it through the relay on port 80). WebSockets (Socket.IO) need no extra configuration. `api.` is not compressed because it streams file downloads and server-sent chat replies.

---

## 8. Cloudflare CDN worker and Modal

From any machine with the repo and the right logins:

```sh
cd apps/api/src/services/cdn-worker
npx wrangler secret put CDN_SECRET      # same value as in apps/api/.env
npx wrangler deploy
```

Cloudflare dashboard → _Workers & Pages_ → the worker → _Settings → Domains & Routes_ → add custom domain `media.yourdomain.com`.

Modal (once, and after changing `app.py` or media-worker code):

```sh
pnpm --filter api modal:deploy
```

---

## 9. First run

```sh
cd ~/cloud-vault/apps/api
docker compose exec backend node dist/scripts/set-admin-role.js you@example.com
```

1. Open `https://app.yourdomain.com`, sign up (the code arrives by email), upload a file, try chat and search.
2. Open `https://admin.yourdomain.com` and sign in.
3. Open the Browser app and load a page.

---

## 10. Keeping it running

### 10.1 Layers of automatic recovery

| Failure                                      | What recovers it                                                             |
| -------------------------------------------- | ---------------------------------------------------------------------------- |
| A container crashes                          | Docker `restart: unless-stopped`                                             |
| A container hangs (unhealthy)                | `autoheal` (§5)                                                              |
| Power cut                                    | UPS; BIOS auto power-on; Docker, Caddy and WireGuard are `systemctl enable`d |
| ISP drops and reconnects (new CGNAT mapping) | WireGuard keepalive re-establishes the tunnel by itself                      |
| Tunnel stuck anyway                          | Watchdog timer (§10.2)                                                       |
| Bad deploy                                   | CI/CD health check + automatic rollback (§12)                                |
| Whole machine dead / house offline           | External uptime monitor alerts you (§10.3)                                   |
| Disk filling with logs                       | Docker log rotation (§2)                                                     |
| Data loss                                    | Nightly MongoDB backup (§10.4); files themselves live in R2                  |

### 10.2 Tunnel watchdog

`/usr/local/bin/wg-watchdog`:

```sh
#!/bin/sh
ping -c 3 -W 3 10.8.0.1 >/dev/null 2>&1 || systemctl restart wg-quick@wg0
```

`/etc/systemd/system/wg-watchdog.service`:

```ini
[Unit]
Description=Restart WireGuard if the relay is unreachable

[Service]
Type=oneshot
ExecStart=/usr/local/bin/wg-watchdog
```

`/etc/systemd/system/wg-watchdog.timer`:

```ini
[Unit]
Description=Check the WireGuard tunnel every minute

[Timer]
OnBootSec=2min
OnUnitActiveSec=1min

[Install]
WantedBy=timers.target
```

```sh
sudo chmod +x /usr/local/bin/wg-watchdog
sudo systemctl daemon-reload
sudo systemctl enable --now wg-watchdog.timer
```

### 10.3 External uptime monitoring

Nothing on the PC can tell you the PC is down. Use a free external monitor — **UptimeRobot** or **Better Stack** — to check every 5 minutes:

- `https://api.yourdomain.com/`
- `https://app.yourdomain.com/`
- `https://admin.yourdomain.com/`

and alert you by email or mobile push.

### 10.4 MongoDB backups

`~/backup-mongo.sh`:

```sh
#!/bin/sh
set -e
cd ~/cloud-vault/apps/api
mkdir -p ~/backups
docker compose exec -T mongo mongodump --archive --gzip > ~/backups/mongo-$(date +%F).archive.gz
find ~/backups -name 'mongo-*.archive.gz' -mtime +14 -delete
```

```sh
chmod +x ~/backup-mongo.sh
crontab -e
# add:
30 3 * * * ~/backup-mongo.sh
```

Copy the backups off the machine regularly (e.g. to R2 with `rclone`), otherwise a dead SSD takes the backups with it. Restore with `docker compose exec -T mongo mongorestore --archive --gzip --drop < file.archive.gz`.

### 10.5 Everyday commands

```sh
cd ~/cloud-vault/apps/api
docker compose ps                                   # status and health
docker compose logs -f --tail=200 backend           # follow logs
docker compose restart backend
docker stats                                        # live CPU / RAM per container
docker ps --filter label=cloudvault.rbi             # remote-browser containers
sudo wg show                                        # tunnel status
```

---

## 11. Capacity

On an 8 GB PC with `COMPUTE_BACKEND=modal`:

| Component                             | RAM                    |
| ------------------------------------- | ---------------------- |
| Ubuntu + Caddy + WireGuard            | ~0.5 GB                |
| Mongo + Redis + Qdrant                | ~1.5 GB                |
| backend + embed-worker + media-worker | ~0.8 GB                |
| web + admin                           | ~0.6 GB                |
| **Left for remote-browser sessions**  | **~4 GB → 2 sessions** |

Upload bandwidth is the other limit: each remote-browser session streams ~2–3 Mbps upstream. API traffic is small, and file uploads/downloads go straight between the user and R2/Cloudflare, never through your PC.

Latency: every request goes user → relay → home PC → relay → user. With a Dubai relay and users in Pakistan, expect **~100 ms** round trip. A public IP from your ISP (no relay) would cut that to ~10–30 ms for users in Pakistan.

---

## 12. CI/CD

```mermaid
flowchart LR
    push["git push to main"] --> ci["CI (GitHub-hosted)<br/>install · typecheck · lint · build"]
    ci -- "pass" --> deploy["Deploy job<br/>SSH to relay → tunnel → home PC"]
    ci -- "fail" --> stop["Nothing deployed"]
    deploy --> script["cloudvault-deploy on home PC<br/>fetch · build · up · health check"]
    script -- "healthy" --> done["Live"]
    script -- "unhealthy" --> rollback["Rebuild previous commit<br/>job fails → email"]
```

### 12.1 Design choices

- **CI runs on GitHub's machines**, so testing never competes with the live site for RAM. Images are still built on the home PC, so the deployed build matches its `.env`.
- **No self-hosted runner.** The repository is public; GitHub advises against self-hosted runners on public repos because a pull request from a fork could run code on your machine.
- **No extra open port.** GitHub connects to the relay's existing SSH as `ghdeploy`, a user with no shell and no sudo whose key may only open a tunnel to `10.66.66.3:22`. The home PC's SSH is never exposed to the internet.
- **The deploy key can do exactly one thing.** On the home PC it only works from the relay's tunnel address and is bound to a forced command, so even a leaked key could only redeploy a commit that is already on `main`.
- **Deploys survive a dropped connection.** The forced command starts the real deploy in the background and streams its log; if GitHub's SSH session drops, the deploy still finishes.
- **The old version keeps serving while images build.** Containers are only swapped at the end, so downtime is a few seconds.
- **Automatic rollback.** If the new version fails to build or isn't healthy within 3 minutes, the previous commit is redeployed (fast, because its image layers are cached) and the job fails, which emails you.

### 12.2 Deploy scripts on the home PC

Both live outside the repository, so a commit can't change the scripts that deploy it.

`~/.local/bin/cloudvault-deploy` — the forced command. It validates the commit ID, starts the runner in the background and streams its log:

```bash
#!/usr/bin/env bash
set -euo pipefail

SHA="${SSH_ORIGINAL_COMMAND:-${1:-}}"
if [[ ! "$SHA" =~ ^[0-9a-f]{40}$ ]]; then
  echo "usage: cloudvault-deploy <40-character commit sha>" >&2
  exit 2
fi

STATE="$HOME/.cloudvault-deploy"
LOG="$STATE/$SHA.log"
RESULT="$STATE/$SHA.result"
mkdir -p "$STATE"
rm -f "$RESULT"
: > "$LOG"

setsid nohup "$HOME/.local/bin/cloudvault-deploy-run" "$SHA" "$RESULT" >> "$LOG" 2>&1 < /dev/null &
RUNNER=$!

tail -n +1 -f --pid="$RUNNER" "$LOG"

[[ -f "$RESULT" ]] || { echo "deploy runner exited without a result" >&2; exit 1; }
exit "$(cat "$RESULT")"
```

`~/.local/bin/cloudvault-deploy-run` — does the work:

```bash
#!/usr/bin/env bash
set -euo pipefail

SHA="$1"
RESULT="$2"
REPO="$HOME/cloud-vault"
COMPOSE_DIR="$REPO/apps/api"

trap 'echo $? > "$RESULT"' EXIT

exec 9>"$HOME/.cloudvault-deploy/lock"
flock -n 9 || { echo "Another deploy is running"; exit 1; }

cd "$REPO"
git fetch --quiet origin main
if ! git merge-base --is-ancestor "$SHA" origin/main; then
  echo "$SHA is not on main"
  exit 1
fi

PREVIOUS="$(git rev-parse HEAD)"

deploy() {
  git -c advice.detachedHead=false checkout --quiet "$1"
  (
    cd "$COMPOSE_DIR"
    docker compose --profile worker-image build rbi-worker
    docker compose build
    docker compose up -d --remove-orphans
  )
}

status_ok() {
  local code
  code="$(curl -s -o /dev/null -w "%{http_code}" --max-time 5 "$1" || true)"
  [[ "$code" =~ ^[234] ]]
}

healthy() {
  for _ in $(seq 1 36); do
    if status_ok http://127.0.0.1:4000/ && status_ok http://127.0.0.1:3000/ && status_ok http://127.0.0.1:3001/; then
      return 0
    fi
    sleep 5
  done
  return 1
}

echo "$(date -u +%FT%TZ) Deploying $SHA (current $PREVIOUS)"

if deploy "$SHA" && healthy; then
  docker image prune -f > /dev/null
  docker builder prune -f --filter until=168h > /dev/null
  echo "$(date -u +%FT%TZ) Deployed $SHA"
  exit 0
fi

echo "$(date -u +%FT%TZ) $SHA failed to build or is unhealthy, rolling back to $PREVIOUS"
if deploy "$PREVIOUS" && healthy; then
  echo "$(date -u +%FT%TZ) Rolled back to $PREVIOUS"
else
  echo "$(date -u +%FT%TZ) ROLLBACK ALSO FAILED, check the server"
fi
exit 1
```

```sh
chmod 755 ~/.local/bin/cloudvault-deploy ~/.local/bin/cloudvault-deploy-run
```

Logs of every deploy are kept in `~/.cloudvault-deploy/<sha>.log`. The working copy on the PC must stay clean (no local edits) — keep every change in git and `.env` (which is git-ignored).

### 12.3 Deploy key

Generate a key pair anywhere (it is only needed long enough to upload it):

```sh
ssh-keygen -t ed25519 -N "" -C github-actions-cloudvault-deploy -f ghdeploy
```

**Relay:** a user that can only forward to the home PC's SSH:

```sh
sudo adduser --disabled-password --gecos "" --shell /usr/sbin/nologin ghdeploy
sudo install -d -m 700 -o ghdeploy -g ghdeploy /home/ghdeploy/.ssh
echo 'restrict,port-forwarding,permitopen="10.66.66.3:22",command="/bin/false" <ghdeploy.pub contents>' \
  | sudo tee /home/ghdeploy/.ssh/authorized_keys
sudo chown ghdeploy:ghdeploy /home/ghdeploy/.ssh/authorized_keys
sudo chmod 600 /home/ghdeploy/.ssh/authorized_keys
```

**Home PC:** append to `~/.ssh/authorized_keys`, as one line:

```
restrict,from="10.66.66.1",command="/home/<USER>/.local/bin/cloudvault-deploy" <ghdeploy.pub contents>
```

**Host keys** for GitHub to verify both machines (the home PC's key is listed under its tunnel address):

```sh
ssh-keyscan -t ed25519 <RELAY_IP> > known_hosts
ssh-keyscan -t ed25519 <home PC LAN IP> | sed 's/^[^ ]*/10.66.66.3/' >> known_hosts
```

### 12.4 GitHub secrets

Create an environment `production` and its secrets (repository → _Settings → Environments_, or with the GitHub CLI):

```sh
gh api -X PUT repos/<owner>/<repo>/environments/production
gh secret set DEPLOY_SSH_KEY     --env production < ghdeploy
gh secret set DEPLOY_KNOWN_HOSTS --env production < known_hosts
gh secret set DEPLOY_RELAY_HOST  --env production --body "<RELAY_IP>"
gh secret set DEPLOY_HOME_HOST   --env production --body "10.66.66.3"
gh secret set DEPLOY_HOME_USER   --env production --body "<USER>"
rm ghdeploy known_hosts
```

Environment secrets are only given to jobs that use that environment, and never to workflows triggered by pull requests from forks. Keeping the IPs in secrets also keeps them out of the public repository and its logs.

### 12.5 CI workflow

`.github/workflows/ci.yml`:

```yaml
name: CI

on:
  pull_request:
  push:
    branches: [main]

concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true

permissions:
  contents: read

jobs:
  check:
    runs-on: ubuntu-latest
    timeout-minutes: 30
    env:
      NEXT_PUBLIC_BASE_BACKEND_URL: https://api.example.com
      NEXT_PUBLIC_ADMIN_APP_URL: https://admin.example.com
      NEXT_PUBLIC_WEB_APP_URL: https://app.example.com
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 24
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm typecheck
      - run: pnpm lint
      - run: pnpm build
```

The `NEXT_PUBLIC_*` placeholders only let the frontends compile; real values are baked into the images on the server. `pnpm/action-setup` reads the pnpm version from `packageManager` in `package.json`.

### 12.6 Deploy workflow

`.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  workflow_run:
    workflows: [CI]
    types: [completed]
    branches: [main]
  workflow_dispatch:

concurrency:
  group: deploy
  cancel-in-progress: false

permissions:
  contents: read

jobs:
  deploy:
    if: >-
      github.event_name == 'workflow_dispatch' ||
      (github.event.workflow_run.conclusion == 'success' &&
       github.event.workflow_run.event == 'push')
    runs-on: ubuntu-latest
    environment: production
    timeout-minutes: 120
    steps:
      - name: Configure SSH
        env:
          KEY: ${{ secrets.DEPLOY_SSH_KEY }}
          KNOWN_HOSTS: ${{ secrets.DEPLOY_KNOWN_HOSTS }}
          RELAY_HOST: ${{ secrets.DEPLOY_RELAY_HOST }}
          HOME_HOST: ${{ secrets.DEPLOY_HOME_HOST }}
          HOME_USER: ${{ secrets.DEPLOY_HOME_USER }}
        run: |
          install -m 700 -d ~/.ssh
          printf '%s\n' "$KEY" > ~/.ssh/deploy
          chmod 600 ~/.ssh/deploy
          printf '%s\n' "$KNOWN_HOSTS" > ~/.ssh/known_hosts
          cat > ~/.ssh/config <<EOF
          Host relay
            HostName $RELAY_HOST
            User ghdeploy
          Host homepc
            HostName $HOME_HOST
            User $HOME_USER
            ProxyJump relay
          Host *
            IdentityFile ~/.ssh/deploy
            IdentitiesOnly yes
            StrictHostKeyChecking yes
            ServerAliveInterval 30
            ServerAliveCountMax 10
          EOF

      - name: Deploy
        env:
          SHA: ${{ github.event.workflow_run.head_sha || github.sha }}
        run: ssh homepc "$SHA"
```

- It runs only after CI **succeeds** on a **push to `main`** — never for pull requests.
- `concurrency: deploy` queues deploys so two never overlap.
- _Actions → Deploy → Run workflow_ deploys `main` by hand (e.g. after a server rebuild).
- A failed deploy (including an automatic rollback) marks the run red and GitHub emails you.

### 12.7 Protect `main` (optional)

If you work through pull requests: repository → _Settings → Branches → Add rule_ for `main` → require a pull request and the **check** status check. A change can then only reach production after CI passes. Skip this while you push straight to `main`; CI still gates the deploy either way.

### 12.8 Test the pipeline

1. Push a small change to `main` and watch _Actions_: CI → Deploy → green.
2. Test the rollback: push a commit that breaks the backend on start, confirm the job goes red and the site stays on the previous version, then revert.

---

## 13. Checklist

- [ ] DNS A records → relay IP, grey cloud
- [ ] Relay: WireGuard, forwarding rules, cloud firewall ports
- [ ] Home PC: Ubuntu, Docker, swap, log rotation, BIOS power-on, UPS
- [ ] Tunnel up (`ping 10.8.0.1`), watchdog timer enabled
- [ ] `apps/api/.env` production values; Google, Stripe, Resend dashboards updated
- [ ] `docker-compose.prod.yml` with autoheal
- [ ] Images built, `docker compose up -d`, all healthy
- [ ] Caddy certificates issued; site reachable from mobile data
- [ ] CDN worker on `media.yourdomain.com`; Modal deployed
- [ ] Admin role granted
- [ ] Uptime monitor alerts set up
- [ ] Nightly Mongo backup + off-site copy
- [ ] Deploy script, restricted deploy key, GitHub environment secrets
- [ ] CI and Deploy workflows; branch protection on `main`
