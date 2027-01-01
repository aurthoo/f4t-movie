# Free4Talk bridge protocol boundary

## Trust boundary

The bridge accepts messages only when both conditions hold:

- `event.source === window.parent`
- `event.origin === "https://www.free4talk.com"`

Inbound messages are schema-validated before they can update app state or reach feature listeners. For interparticipant `MESSAGE` events, the sender is always the host-provided `from` field. Never trust a sender ID copied from `data`.

## Lifecycle

1. Register the `message` listener.
2. Send `{ cmd: "READY" }` to the exact Free4Talk parent origin.
3. Process host `ME`, `PARTICIPANT_LIST`, `DISPLAY_MODE`, `READY`, and `MESSAGE` events.
4. Start room features only after the host readiness lifecycle is complete.

Standalone browser preview deliberately does not claim a room connection.

## Interparticipant messages

Use `sendFree4TalkMessage(to, data, "TCP")` for important ordered actions such as session creation, playback commands, media changes, and snapshots. Use UDP only for expendable, high-frequency updates where losing an update is harmless.

The host protocol supports one or multiple recipient IDs; multiple IDs are joined with `|`. Keep payloads small and avoid chatty polling. Feature modules consume inbound messages through `subscribeToRoomMessages` and must validate their own `data` payloads with feature-specific Zod schemas.

## Privacy and lifecycle constraints

Participant IDs are temporary and room-scoped. Do not persist them, use them as analytics identifiers, or correlate them between rooms. The minimized display mode must mute all app audio output. The bridge does not provide authentication or authorization tokens.
