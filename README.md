# Free4Talk Movie

A Netflix-inspired, frontend-first movie discovery and synchronized watch-party app designed to run inside the Free4Talk external-app iframe.

> This repository is a starter foundation. The visual shell and initial Free4Talk message bridge are included; movie APIs, licensed playback catalog, synchronized session engine, chat, and voting are planned implementation work.

## Technology

- React + TypeScript + Vite
- Bun
- Tailwind-ready styling foundation (custom CSS starter)
- Zustand, TanStack Query, Zod
- Vitest and Playwright
- GitHub Actions + GitHub Pages

## Requirements

- Bun 1.1+
- Git
- Node.js 20+ (for tooling compatibility)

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

The Vite base path is configured for a repository named `free4talk-movie`. If you rename the repository, update `base` in `vite.config.ts` and the deploy workflow if needed.

1. Create a new public GitHub repository named `free4talk-movie`.
2. Upload/push this project to the repository.
3. Push to `main` to trigger deployment.
4. In GitHub repository settings, ensure Pages uses **GitHub Actions**.
5. Confirm the deployed URL and test it inside Free4Talk.

Production deployment is restricted to `main`. Pull requests and `develop` do not deploy.

## Free4Talk integration

The parent origin is expected to be `https://www.free4talk.com`. The bridge validates both `event.source` and `event.origin`. It sends `READY` after registering its listener. The full room protocol, message routing, session ownership, synchronization, and participant UI still need implementation and testing against the official integration guide.

## Streaming and licensing

Only integrate movie sources that are public-domain or explicitly authorized for the intended playback and embedding. A publicly accessible API or URL is not proof of distribution rights. Do not add scraped or unauthorized streaming links.

Never put confidential API credentials in frontend environment variables. `VITE_*` values are bundled into public client code.

## Free4Talk policy considerations

- Do not collect names, nicknames, emails, phone numbers, passwords, or other identifying information.
- Use Free4Talk-provided participant information and documented profile iframe only.
- Do not track users across rooms or sessions.
- Mute all app audio when the parent sends `DISPLAY_MODE=MINIMIZED`.
- No ads, paid features, subscriptions, or promotional monetization.

## Repository structure

```text
src/
  app/                 App shell and bootstrap
  integrations/
    free4talk/         Free4Talk parent-window bridge
    metadata/          Movie metadata providers (planned)
    streaming/         Playback providers (planned)
  features/            Discovery, watch room, player, sync, chat, etc. (planned)
  components/          Shared UI and layout
  stores/              Client-side state
  styles/              Global design system
tests/                 Unit, integration, and end-to-end tests
docs/                  Architecture and protocol documentation
```

## Roadmap

See [docs/ROADMAP.md](docs/ROADMAP.md).

## License

Choose and add a license after deciding the intended reuse and distribution terms for this project.
