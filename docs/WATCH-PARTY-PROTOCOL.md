# Watch-party protocol

The app sends room messages inside the official Free4Talk parent `MESSAGE` envelope. The bridge validates the parent origin and window source before forwarding a message. Sender identity comes exclusively from the host-provided `from` field and is checked against the current participant roster.

## Version 2

Every app payload has namespace `f4t-movie`, version `2`, and an ephemeral session ID.

- `STATE`: owner-authored full playback snapshot with a monotonically increasing revision. The snapshot includes `movieId` and `sourceId`; `sourceId` is an exact catalog identifier or `null` when the host has not selected a source.
- `END`: owner-authored watch-session termination.
- `REQUEST`: legacy-shaped control request retained in the parser for defensive validation, but rejected by the authority layer. Guests cannot request play, pause, seek, or movie changes.

Version 1 snapshots are rejected. All clients in a room must run a compatible version of this app before sharing playback.

## Authority rules

- Only the Free4Talk room owner may start a watch session or issue movie, source, or playback commands.
- The owner can watch alone; no guest is required to start playback.
- Guests are strictly viewers. They receive the owner's current state and watch the active title, but cannot search/select a room movie, choose a playback source, play, pause, seek, or switch titles.
- Guest UI omits discovery/search and room-control affordances. The guest surface shows a waiting state until the owner starts a session.
- Guest HTML5 controls are disabled for the active shared movie.
- Source selection is validated against the local rights-reviewed catalog and exact approved-host allowlist before the owner publishes it.
- A source selection increments the snapshot revision. The source ID is included in every subsequent snapshot and owner roster-change broadcast.
- Guests resolve only the exact `sourceId` in the snapshot. They never fall back to the first local source. If that exact source is missing or fails local rights/host validation, the guest sees an unavailable state.
- Switching movies clears `sourceId`; guests wait for the host to select a source for the new title.
- The controller rejects guest playback commands, and the authority evaluator rejects guest-originated `REQUEST` messages even if a client attempts to forge one.
- Only host-authored `STATE` snapshots are accepted by guests. Sender identity is verified against the current Free4Talk participant roster.
- Messages from participants outside the current roster, stale revisions, or another session are rejected.

## Reconnect behavior

- The owner broadcasts the latest full snapshot whenever the participant roster changes and when the watch-room controller initializes with an already active owner session.
- Full snapshots contain the selected source ID, so reconnecting and late-joining guests restore the exact host-selected source.
- An empty roster update is treated as transient; it does not end a session.
- If a guest remains in the room but the owner is temporarily absent from a non-empty roster, the guest enters a recoverable waiting state. The current movie/session snapshot is retained, and the player is unmounted locally while waiting.
- When the owner returns, the next owner-authored full snapshot restores ACTIVE state and playback synchronization. A same-session snapshot at the current revision is accepted only while waiting and only from the current owner; stale revisions and cross-session snapshots remain rejected.
- Only an authenticated owner-authored `END` message terminates the guest session. A roster omission alone is not proof of permanent owner departure.
- If the guest itself disappears from the current roster, its local session is closed.

## Transport and security limitations

This is an app-level contract, not a backend or independent authentication system. Delivery, ordering, and availability depend on Free4Talk's messaging transport. A session ID is correlation data, not a secret. The current implementation relies on the parent host's sender metadata and does not cryptographically authenticate messages independently.

## Free4Talk startup readiness

The owner cannot start a session until all three conditions are true:

1. Free4Talk has supplied the local participant identity (ME).
2. The parent has completed its initialization signal (READY).
3. The current PARTICIPANT_LIST contains the local participant with the same ID and role.

The start action is disabled while these conditions are incomplete. The UI distinguishes an app opened outside Free4Talk, an unfinished parent handshake, and a local participant missing from the app roster. If the roster remains incomplete after initialization, close and reopen the app from the room so Free4Talk can register the app participant. This guard prevents the owner from broadcasting a session that guests would reject because its sender is absent from their current roster.
