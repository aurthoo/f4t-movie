# Watch-party lifecycle and recovery

## Session authority

A watch-party session is ephemeral and owned by the current Free4Talk room owner. The app uses temporary, room-scoped participant IDs supplied by Free4Talk. It does not persist participant identities or create a separate account system.

## Ending a session

- The owner can explicitly end the watch party from the panel.
- The owner sends a versioned END message to the current participant roster.
- The owner also sends a best-effort OWNER_LEFT message on the pagehide event.
- Guests accept termination messages only when the trusted Free4Talk sender is currently listed as the room owner.
- If the participant roster updates and the owner is absent, guests close the local watch-party state.
- If the local participant is no longer present in the host roster, its local watch-party state is cleared.

Roster-based cleanup remains authoritative if a best-effort page-exit message is lost.

## Reconnection and stale-session protection

When the owner roster changes, the owner re-broadcasts the latest full state snapshot. A guest can adopt a replacement owner session, but rejects a delayed snapshot whose state timestamp predates the current session's latest known state. Request de-duplication is reset when a new owner session is adopted.

This supports reconnecting participants while the owner session remains alive. It is not durable across a full owner page reload or browser restart: the owner currently creates a new ephemeral session and guests adopt it when its snapshot arrives.

## Remaining validation

- Exercise owner ending, owner tab close, owner network loss, guest reconnect, and owner reconnect with two real Free4Talk clients.
- Confirm Free4Talk roster update timing and whether pagehide messages are delivered consistently in the embedded browser.
- Verify behavior when the roster temporarily reports an empty list; empty roster updates are intentionally ignored to avoid false termination during transient host initialization.