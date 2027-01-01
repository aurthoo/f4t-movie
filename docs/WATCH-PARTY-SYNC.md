# Watch-party media synchronization

The HTML5 player is connected to the versioned watch-room state. The Free4Talk room owner is authoritative: local owner play, pause, seek, and playback progress events publish full state snapshots. Progress broadcasts are throttled to one per 2.5 seconds.

All participants apply matching movie snapshots to their local media element. The player adjusts playback rate and corrects drift only when the difference exceeds 1.25 seconds. It does not apply a room snapshot when the selected media belongs to a different movie. If browser autoplay is rejected, the player exposes a user-gesture recovery control.

When Free4Talk switches the app to `MINIMIZED`, the media element is muted and paused. The player's previous mute preference is restored when the app returns to `NORMAL`. Minimized-mode pause events are not published as owner pause commands, so hiding the app does not silently pause the shared room for everyone.

## Current limitations

- The curated playback catalog is still empty. The synchronization path can be exercised only after a title has an individually verified public-domain or otherwise authorized media source.
- Two-client Free4Talk iframe testing, network interruption/reconnect behavior, and browser autoplay behavior still require manual verification.
- Progress snapshots are best-effort room messages, not a durable event log. A newly joined participant receives the latest full snapshot from the owner.