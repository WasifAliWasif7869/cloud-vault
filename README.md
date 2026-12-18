# CloudVault

CloudVault is a cloud file vault that runs as a desktop in the browser. You can:
- upload and stream files, including adaptive HLS video
- sync Google Drive
- search your files by meaning
- chat with an AI that can read your files
- browse the web in an isolated remote browser

## Documentation

| Doc | What's in it |
|---|---|
| [INSTALLATION.md](INSTALLATION.md) | Running it locally or with Docker |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Every service, how they connect, with diagrams |

## Workspace

| Package | What | Port |
|---|---|---|
| [apps/web](apps/web) | Next.js desktop UI | 3000 |
| [apps/admin](apps/admin) | Next.js admin portal | 3001 |
| [apps/api](apps/api) | Express 5 API, Socket.IO, BullMQ workers | 4000 |
| [apps/api/src/services](apps/api/src/services) | Media worker, remote-browser worker, Cloudflare CDN worker, Modal GPU app | — |
| `packages/settings` | Shared settings schemas, plans and defaults | — |
| `packages/ui` | Shared UI components and theme | — |

## Commands

```sh
pnpm install
pnpm dev          # web + admin + api (via turbo)
pnpm build
pnpm typecheck
pnpm lint
```
