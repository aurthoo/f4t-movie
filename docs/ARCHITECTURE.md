# Architecture

## Principles

1. The Free4Talk adapter is the only module that talks to `window.parent`.
2. Metadata providers and playback providers are independent.
3. The current room owner is authoritative for playback state.
4. Participant IDs are temporary, room-scoped platform identifiers.
5. Every incoming message is validated before it changes application state.
6. Static hosting means no confidential secrets can be stored in frontend code.

## Planned boundaries

- `integrations/free4talk`: parent handshake, participant list, display mode, message transport.
- `integrations/metadata`: movie metadata provider contracts and implementations.
- `integrations/streaming`: playback provider registry and player adapters.
- `features/synchronization`: canonical session state, revisions, drift correction, recovery.
- `features/watch-room`: session UI and orchestration.
- `features/discovery`: catalog, search, movie details.

## No-backend constraints

The application uses Free4Talk room messaging for live participant communication. It does not provide durable shared storage, private API-key protection, or guaranteed delivery after participants disconnect. Implement snapshots and recovery around those constraints.
