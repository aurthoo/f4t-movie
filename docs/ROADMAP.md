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

## P0 — Discovery
- [ ] Metadata provider interface
- [ ] TMDB integration and attribution
- [ ] Search, trending, genres, movie details
- [ ] Cache, loading, empty, and error states

## P0 — Legal playback
- [ ] Provider registry and capability contract
- [ ] HTML5 player adapter
- [ ] Curated public-domain / authorized catalog with evidence
- [ ] Provider compatibility and embed checks

## P0 — Watch party
- [ ] Session creation and joining
- [ ] Owner / guest permissions
- [ ] Versioned Zod-validated message protocol
- [ ] Play, pause, seek, media-change synchronization
- [ ] Drift correction and full-state snapshots
- [ ] Reconnect and owner departure recovery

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
