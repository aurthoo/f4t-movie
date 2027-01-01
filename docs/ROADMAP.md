# Implementation Roadmap

## P0 — Foundation and platform integration
- [x] React, TypeScript, Vite application foundation
- [x] Cinematic responsive visual shell
- [x] Repository metadata and GitHub Pages base path aligned to `f4t-movie`
- [x] Typed and validated Free4Talk parent protocol boundary
- [x] Parent source + origin validation
- [x] Room-message subscription API with host-authoritative sender metadata
- [x] Unit coverage for bridge trust boundary and event routing
- [ ] Generate and commit Bun lockfile; verify CI on GitHub Actions
- [ ] Real Free4Talk iframe lifecycle verification

## P0 — Movie discovery
- [x] Provider-independent movie catalog contract
- [x] TMDB trending, search, and genre endpoints
- [x] Zod validation and app-owned normalized movie types
- [x] TanStack Query caching and search state
- [x] Responsive movie grid, poster fallbacks, loading, empty, and error states
- [x] TMDB attribution and public API-key documentation
- [ ] Configure the public TMDB API key in the deployment environment
- [x] Movie detail dialog with genres, runtime, release date, rating, and synopsis
- [x] Related movie recommendations
- [x] Infinite pagination for trending and search results
- [x] Abortable search/catalog requests and responsive detail layout
- [x] Mobile-first navigation, poster grid, search, touch targets, and responsive detail sheet
- [x] Dialog focus management, background scroll lock, Escape handling, and focus restoration
- [ ] Manual responsive QA at 320px, mobile, tablet, and desktop breakpoints

## P0 — Legal playback
- [x] Provider registry and capability contract (HTML5)
- [x] Rights-aware source schema and strict HTTPS hostname allowlist
- [x] HTML5 player adapter with error and minimized-mode handling
- [x] Rights evidence metadata and source validation tests
- [x] Curated catalog schema requiring title-level permission scope and review metadata
- [x] Catalog resolver rejects unapproved hosts and reports unavailable titles
- [ ] Add individually verified public-domain / authorized titles with evidence
- [x] Integrate rights-aware source panel and source selection into movie details
- [x] Clear unavailable state when no title-level authorized source exists
- [ ] Add individually verified public-domain / authorized titles with evidence
- [ ] Provider compatibility and embed checks for additional formats

## P0 — Watch party
- [ ] Session creation and joining
- [x] Owner / guest authority rules and trusted host-sender validation
- [x] Versioned Zod-validated state/request message protocol
- [x] Monotonic revision checks and stale snapshot rejection
- [x] Full playback-state snapshot contract for recovery
- [ ] Wire protocol to Free4Talk bridge and room lifecycle
- [ ] Play, pause, seek, media-change synchronization
- [ ] Drift correction and full-state snapshots in the live session
- [ ] Reconnect, request de-duplication, and owner departure recovery

## P1 — Social features
- [ ] Participant profile iframe integration
- [ ] Room chat
- [ ] Reactions
- [ ] Next-movie voting

## P1 — Release hardening
- [ ] Cross-browser and mobile tests
- [ ] Security and protocol abuse tests
- [ ] Minimized-mode audio mute
- [ ] Performance and accessibility review
- [ ] Licensing review
- [ ] Free4Talk App Store submission
