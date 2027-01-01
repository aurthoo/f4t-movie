# Watch-party protocol

The app sends its room messages inside the official Free4Talk parent `MESSAGE` envelope. The bridge validates the parent origin and window source before forwarding a message. Sender identity is taken exclusively from the host-provided `from` field and checked against the current participant roster; an app payload must never be treated as proof of identity.

## Version 1

Every app payload has namespace `f4t-movie`, version `1`, and a session ID generated for the current watch session. The session ID is ephemeral and must not be used as a persistent participant or cross-room identifier.

- `STATE`: owner-authored full playback snapshot with a monotonically increasing revision.
- `REQUEST`: guest request for play, pause, seek, or movie change. A request does not directly mutate guest or shared state.

The owner validates guest requests, applies accepted changes, increments the revision, and broadcasts a new full `STATE` snapshot. Guests accept snapshots only from the current owner and only when the revision is newer than the last applied revision.

## Authority and recovery

- Guests never publish authoritative state.
- The host's `from` value and current participant roster determine who sent a message.
- Messages from participants outside the current roster or for another session are rejected.
- Duplicate and out-of-order snapshots are rejected by revision.
- A newly joined or reconnected guest needs the owner's latest full snapshot; delta-only recovery is intentionally not used.
- A new owner/session lifecycle, owner departure, request de-duplication, drift correction, and transport reliability are follow-up integration work.

## Transport and security limitations

This protocol is an app-level contract, not a new backend or authentication system. Delivery, ordering, and availability depend on the Free4Talk host's documented messaging transport. A session ID is correlation data, not a secret. The current implementation validates sender role against the host roster but does not cryptographically authenticate messages independently of the parent host.
