# Watch Synchronization Protocol (Planned)

All custom messages should use a versioned envelope:

```ts
interface AppMessage<T> {
  namespace: "movie-app";
  version: 1;
  type: string;
  sessionId: string;
  eventId: string;
  revision: number;
  timestamp: number;
  payload: T;
}
```

Recommended reliable events: `SESSION_CREATE`, `SESSION_STATE`, `SESSION_JOIN`, `MEDIA_CHANGE`, `PLAY`, `PAUSE`, `SEEK`, `CHAT_MESSAGE`, `VOTE_CAST`, `SESSION_END`.

Potential low-latency events: `OWNER_HEARTBEAT`, `PLAYBACK_TICK`, `REACTION`.

The room owner is authoritative. Guests reject stale revisions, deduplicate event IDs, and request or await a full state snapshot after reconnect. Validate sender identity using the Free4Talk `MESSAGE.from` field.
