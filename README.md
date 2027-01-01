# Free4Talk Movie

A frontend-first movie discovery and synchronized watch-party app designed to run inside the Free4Talk external-app iframe.

> Current status: foundation and platform bridge hardening. Movie metadata, verified playback providers, synchronized sessions, and social features are staged in the roadmap and are not yet complete.

## Technology

- React + TypeScript + Vite
- Bun
- Zustand, TanStack Query, Zod
- Vitest and Playwright
- GitHub Actions + GitHub Pages

## Requirements

- Bun 1.1+
- Node.js 20+ (tooling compatibility)
- Git

## Run locally

```bash
bun install
bun run dev
```

## Validate

```bash
bun run typecheck
bun run lint
bun run test
bun run build
```

## GitHub Pages

This repository is `aurthoo/f4t-movie`; the production Vite base path is `/f4t-movie/`.

1. In repository settings, configure Pages to use **GitHub Actions**.
2. Merge reviewed changes into `main`.
3. The Pages workflow deploys only pushes to `main` (or a manual dispatch from the default branch).
4. Test the deployed URL inside a real Free4Talk room.

CI runs on `main`, `develop`, and pull requests. Development commits belong on `develop`; do not deploy from `develop`.

## Free4Talk integration

The parent origin is exactly `https://www.free4talk.com`. The bridge validates both `event.source === window.parent` and `event.origin`, registers its message listener before sending `{ cmd: "READY" }`, validates inbound payloads, and exposes a typed subscription boundary for feature modules.

The app must be tested in a real room. A local preview is not evidence that platform integration works.

## Streaming and licensing

Only integrate movie sources that are public-domain or explicitly authorized for the intended playback and embedding. A publicly accessible API, page, or media URL is not proof of distribution rights or embed permission. Do not add scraped or unauthorized streaming links.

Never put confidential API credentials in frontend environment variables. `VITE_*` values are bundled into public client code.

## Free4Talk policy considerations

- Do not collect names, nicknames, emails, phone numbers, passwords, or other identifying information.
- Use Free4Talk-provided participant information and documented profile iframe only.
- Participant IDs are temporary and room-scoped; never use them for cross-room tracking.
- Mute all app audio when the parent sends `DISPLAY_MODE=MINIMIZED`.
- No ads, paid features, subscriptions, promotional banners, or monetization.

## Repository structure

```text
src/
  app/                 App shell and bootstrap
  integrations/
    free4talk/         Validated parent-window bridge and protocol
    metadata/          Movie metadata providers (planned)
    streaming/         Authorized playback providers (planned)
  features/            Discovery, watch room, player, sync, chat, etc. (planned)
  components/          Shared UI and layout
  styles/              Global design system
tests/                 Unit, integration, and end-to-end tests
docs/                  Architecture and protocol documentation
```

## Roadmap

See [docs/ROADMAP.md](docs/ROADMAP.md).

## License

Choose and add a license after deciding the intended reuse and distribution terms for this project.
