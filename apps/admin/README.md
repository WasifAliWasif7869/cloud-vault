# CloudVault — admin

The admin portal: users, files, plans, BullMQ queues, broadcasts, app settings and the audit log.

Next.js 16 (App Router) · React 19 · Tailwind 4 · React Query · react-table · recharts.

## Access

There is no separate login. The portal reuses the web app's `sid` cookie session. Three checks gate access:

1. The user must have the `admin` role:
   ```sh
   pnpm --filter api admin:grant you@example.com          # --revoke to undo
   ```
2. Each session must pass an emailed 6-digit step-up code, which stays valid for 12 hours.
3. The API checks every request: `adminMiddleware` checks the role, then `adminVerifiedMiddleware` checks the step-up. Every action is written to the audit log.

## Setup

Needs the API and web app running (see [INSTALLATION.md](../../INSTALLATION.md)). Create `apps/admin/.env`:

```dotenv
NEXT_PUBLIC_BASE_BACKEND_URL=http://localhost:4000
NEXT_PUBLIC_WEB_APP_URL=http://localhost:3000
```

```sh
pnpm --filter admin dev      # http://localhost:3001
```

## Pages

| Route | What |
|---|---|
| `/` | Overview |
| `/users`, `/users/[userId]` | Search, edit plan and limits, suspend, sign out, reset usage, delete |
| `/files` | Failed and largest files, retry processing |
| `/plans` | Plan limits, prices and Stripe price IDs |
| `/queues`, `/queues/[queue]` | BullMQ queues: pause, retry failed, retry or remove jobs |
| `/broadcasts` | Announcements to users (in-app and email) |
| `/settings` | Feature flags, maintenance mode, announcement, chat, search, security, notification defaults |
| `/audit-log` | Every admin action |

Settings are validated against the shared schemas in `@cloudvault/settings`. Saving them reaches every API process and connected client immediately.

Coding conventions for this app are in [CLAUDE.md](CLAUDE.md). The architecture overview is in [ARCHITECTURE.md](../../ARCHITECTURE.md#32-appsadmin--the-portal).
