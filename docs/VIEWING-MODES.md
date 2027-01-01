# Viewing modes

The app supports two entry points while sharing the same movie discovery and rights-aware playback features.

## Standalone GitHub Pages site

- Open the published GitHub Pages URL directly in a normal browser tab.
- Movie discovery, search, details, recommendations, and authorized playback do not require a Free4Talk parent window.
- The standalone UI does not show room controls or ask the visitor to create a Free4Talk watch party.
- Playback controls remain local to that browser session.

## Free4Talk room

- The Free4Talk parent bridge is optional. It activates only when the app is embedded by the trusted Free4Talk origin.
- The room owner can start a watch-party session and watch alone; starting a session does not require another participant to be present.
- The owner remains authoritative for shared play, pause, seek, and movie changes.
- Guests in the same Free4Talk room receive the owner session state and follow the shared movie. Their local playback controls are disabled for the synchronized title.
- A title that is not the active shared movie remains independently playable; an unrelated room session must not lock its controls.
- When the app is minimized by Free4Talk, app media is paused and muted as required by the host integration.

## Shared limitations

The metadata catalog is not a streaming catalog. TMDB metadata and artwork do not grant playback rights. The curated playback catalog remains empty until each title has a public-domain or explicitly authorized source, supporting evidence, territory, and permission scope. Therefore, the UI can discover and describe movies before it can legally play them.

## Verification still required

- Test standalone navigation and playback in a normal browser tab on GitHub Pages.
- Test host-only playback with a real Free4Talk room owner and no guests.
- Test owner + multiple guests with two or more real clients, including a late-joining guest.
- Confirm that unrelated movie playback remains local while a different title is active in the room.
- Confirm that all clients pause and mute app media in Free4Talk MINIMIZED mode.
