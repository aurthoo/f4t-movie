# Watch-party protocol

The app sends room messages inside the official Free4Talk parent `MESSAGE` envelope. The bridge validates the parent origin and window source before forwarding a message. Sender identity comes exclusively from the host-provided `from` field and is checked against the current participant roster.

## Version 1

Every app payload has namespace `f4t-movie`, version `1`, and an ephemeral session ID.

- `STATE`: owner-authored full playback snapshot with a monotonically increasing revision.
- `END`: owner-authored watch-session termination.
- `REQUEST`: legacy-shaped control request retained in the parser for defensive validation, but rejected by the authority layer. Guests cannot request play, pause, seek, or movie changes.

## Authority rules

- Only the Free4Talk room owner may start a watch session or issue movie/playback commands.
- The owner can watch alone; no guest is required to start playback.
- Guests are strictly viewers. They receive the owner's current state and watch the active title, but cannot search/select a room movie, play, pause, seek, or switch titles.
- Guest UI omits discovery/search and room-control affordances. The guest surface shows a waiting state until the owner starts a session.
- Guest HTML5 controls are disabled for the active shared movie. Guest source selection is read-only.
- The controller rejects guest playback commands, and the authority evaluator rejects guest-originated `REQUEST` messages even if a client attempts to forge one.
- Only host-authored `STATE` snapshots are accepted by guests. Sender identity is verified against the current Free4Talk participant roster.
- Messages from participants outside the current roster, stale revisions, or another session are rejected.

## Recovery

A newly joined or reconnected guest needs the owner's latest full snapshot; delta-only recovery is intentionally not used. The owner re-broadcasts the latest snapshot when the participant roster changes.

## Transport and security limitations

This is an app-level contract, not a backend or independent authentication system. Delivery, ordering, and availability depend on Free4Talk's messaging transport. A session ID is correlation data, not a secret. The current implementation relies on the parent host's sender metadata and does not cryptographically authenticate messages independently.
