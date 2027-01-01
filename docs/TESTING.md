# Testing Strategy

## Unit
- Free4Talk message validation and origin filtering
- event revisions and duplicate handling
- synchronization drift calculations
- provider capability and rights validation

Run with `bun run test`.

## Browser end-to-end

Playwright runs Chromium against the local Vite development server. TMDB requests are intercepted and answered with deterministic fixtures; tests never require a real API key or make requests to TMDB.

Run locally:

```sh
bun install
bunx playwright install chromium
bun run test:e2e
```

Current browser coverage:
- Standalone movie discovery renders a catalog result.
- Opening movie details shows the expected metadata and standalone viewing state.
- Escape closes the details dialog.
- Movie search renders matching results.
- The 320px mobile viewport does not introduce horizontal page overflow.

## Free4Talk room validation

The next browser-test layer should use a real parent-origin iframe harness to exercise two isolated clients. Required scenarios:
- initial READY handshake and participant roster
- owner creates a session; guest joins late and receives the exact selected source
- owner play, pause, and seek updates
- guest controls remain unavailable
- owner temporarily disappears and reconnects
- guest autoplay rejection and user-gesture recovery
- owner ends session and guests return to waiting state
- MINIMIZED mode pauses and mutes audio

The existing unit and lifecycle tests cover protocol and state-machine rules, but they do not replace browser tests with two isolated clients. Test against a real Free4Talk room before submitting for review.
