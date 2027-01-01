# Free4Talk Movie

A frontend-first movie discovery and playback app that works as a standalone GitHub Pages site or as a synchronized watch-party app inside the Free4Talk external-app iframe.

> Current status: Free4Talk platform bridge and TMDB-powered movie discovery are implemented. A rights-aware HTML5 playback adapter and reviewed catalog boundary are implemented. The curated catalog currently contains no playable titles; synchronized watch-party sessions remain upcoming.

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
cp .env.example .env.local
# Set VITE_TMDB_API_KEY in .env.local; leave media hosts empty until sources are rights-reviewed
bun run dev
```

Request a TMDB API key at https://www.themoviedb.org/settings/api. The browser-side API key is visible in the built app; do not use a private API Read Access Token or other confidential credential.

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
2. Add a repository Actions secret named `TMDB_API_KEY` containing the TMDB API v3 key.
3. Merge reviewed changes into `main`.
4. The Pages workflow deploys only pushes to `main` (or a manual dispatch from the default branch).
5. Test the deployed URL inside a real Free4Talk room.

CI runs on `main`, `develop`, and pull requests. Development commits belong on `develop`; do not deploy from `develop`.

## Viewing modes\n\nThe published site works directly in a browser without Free4Talk. When embedded in a Free4Talk room, the room owner can start a watch party and watch alone; guests in the room follow the owner-authoritative playback state. See [docs/VIEWING-MODES.md](docs/VIEWING-MODES.md) for the behavior and real-client verification checklist.\n\n## Free4Talk integration

The parent origin is exactly `https://www.free4talk.com`. The bridge validates both `event.source === window.parent` and `event.origin`, registers its message listener before sending `{ cmd: "READY" }`, validates inbound payloads, and exposes a typed subscription boundary for feature modules.

The app must be tested in a real room. A local preview is not evidence that platform integration works.

## Movie metadata

See [docs/MOVIE-METADATA.md](docs/MOVIE-METADATA.md) for metadata provider architecture, API setup, caching, and attribution. See [docs/PLAYBACK-PROVIDERS.md](docs/PLAYBACK-PROVIDERS.md) for the rights-aware player contract and host allowlist. See [docs/PLAYBACK-CATALOG.md](docs/PLAYBACK-CATALOG.md) for title-level source review requirements. See [docs/MOBILE-UX.md](docs/MOBILE-UX.md) for mobile-first breakpoints, accessibility behavior, and the responsive QA matrix. TMDB metadata does not grant movie playback rights.

## Streaming and licensing

Only integrate movie sources that are public-domain or explicitly authorized for the intended playback and embedding. A publicly accessible API, page, or media URL is not proof of distribution rights or embed permission. The static playback catalog is intentionally empty until individual title-level clearance is documented. Do not add scraped or unauthorized streaming links.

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
    metadata/          Provider-neutral movie catalog + TMDB adapter
    playback/          Rights-aware providers, catalog, and HTML5 adapter
  features/
    discovery/         Search, trending, genres, movie cards
    watch-room/        Synchronized watch party (planned)
  components/          Shared UI and layout
  styles/              Global design system
docs/                  Architecture and integration guides
```

## Roadmap

See [docs/ROADMAP.md](docs/ROADMAP.md).

## License

Choose and add a license after deciding the intended reuse and distribution terms for this project.
