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

## P0 — Viewing modes
- [x] Standalone GitHub Pages entry without requiring a Free4Talk parent window
- [x] Hide room-only controls in standalone mode
- [x] Allow the room owner to play the active title alone
- [x] Keep non-active titles locally playable while a different room title is synchronized
- [x] Hide discovery/search from Free4Talk guests
- [x] Provide guests with a dedicated watch-only screen and waiting state
- [x] Disable guest playback controls and source selection
- [ ] Add direct movie deep links and restore selected movie on refresh
- [ ] Verify standalone and host-only flows in production-like browsers

## P0 — Legal playback
- [x] Provider registry and capability contract (HTML5)
- [x] Rights-aware source schema and strict HTTPS hostname allowlist
- [x] HTML5 player adapter with error and minimized-mode handling
- [x] Rights evidence metadata and source validation tests
- [x] Curated catalog schema requiring title-level permission scope and review metadata
- [x] Catalog resolver rejects unapproved hosts and reports unavailable titles
- [x] Integrate rights-aware source panel and source selection into movie details
- [x] Clear unavailable state when no title-level authorized source exists
- [ ] Add individually verified public-domain / authorized titles with evidence
- [ ] Provider compatibility and embed checks for additional formats

## P0 — Watch party
- [x] Ephemeral owner session creation and guest session adoption from owner snapshots
- [x] Owner / guest authority rules and trusted host-sender validation
- [x] Version 2 Zod-validated state protocol with exact shared source identity
- [x] Monotonic revision checks and stale snapshot rejection
- [x] Full playback-state snapshot contract for recovery
- [x] Wire protocol to Free4Talk bridge and participant-roster lifecycle
- [x] Owner-authoritative play, pause, seek, and movie-change state transitions
- [x] Reject all guest playback requests; host is the only playback authority
- [x] Guest watch-only experience with automatic active-movie loading
- [x] Full snapshot replay when the participant roster changes
- [x] Connect owner media-element play, pause, seek, and progress events to authoritative room snapshots
- [x] Apply shared state to HTML5 players with autoplay-rejection recovery
- [x] Correct playback drift only when it exceeds the 1.25-second threshold
- [x] Throttle owner progress snapshots to avoid flooding the Free4Talk message channel
- [ ] Verify synchronized playback end-to-end with two real Free4Talk clients
- [x] Explicit owner end-party message with owner-only authorization
- [x] Owner page-exit notification and guest cleanup on owner departure
- [x] Participant-roster lifecycle handling for local departure and owner disconnect
- [x] Reject delayed snapshots from older owner sessions
- [x] Owner snapshot replay on participant roster changes for reconnect recovery
- [x] Host-only source selection validated against the rights-reviewed catalog and exact media-host allowlist
- [x] Include source ID in every authoritative snapshot and clear it when the host changes movies
- [x] Resolve the exact host-selected source for guests; never fall back to a different local source
- [x] Late-join snapshots restore the host's selected source ID
- [ ] Test source-selection and late-join recovery with two real Free4Talk clients
- [ ] Verify reconnect and owner departure end-to-end with two real Free4Talk clients
- [ ] Durable reconnect recovery across full page reloads and browser restarts

## P1 — Social features
- [ ] Participant profile iframe integration
- [ ] Room chat
- [ ] Reactions
- [ ] Next-movie voting

## P1 — Release hardening
- [ ] Cross-browser and mobile tests
- [ ] Security and protocol abuse tests
- [x] Minimized-mode media pause and audio mute with prior mute preference restoration
- [ ] Performance and accessibility review
- [ ] Licensing review
- [ ] Free4Talk App Store submission
