# Viewing modes

The app supports standalone GitHub Pages viewing and an optional Free4Talk room experience.

## Standalone GitHub Pages site

- Open the published GitHub Pages URL directly in a normal browser tab.
- Movie discovery, search, details, recommendations, and authorized playback do not require a Free4Talk parent window.
- Playback controls remain local to that browser session.

## Free4Talk room

- The Free4Talk parent bridge is optional and activates only inside the trusted Free4Talk origin.
- Only the room owner can search/select the movie for the room, start a watch session, play, pause, seek, or change the active movie.
- The owner can start and watch a movie alone; guests are not required.
- Guests have a dedicated watch-only screen. They cannot access movie search/discovery or playback controls in room mode.
- Guests automatically receive the current owner snapshot and watch the active title. Before the owner starts a session, guests see a waiting state.
- Guests cannot send playback requests. This is enforced both in the UI/controller and by the room-message authority validator.
- A guest's media controls and source picker are disabled for the shared movie.
- When the app is minimized by Free4Talk, app media is paused and muted as required by the host integration.

## Shared limitations

The metadata catalog is not a streaming catalog. TMDB metadata and artwork do not grant playback rights. The curated playback catalog remains empty until each title has a public-domain or explicitly authorized source, supporting evidence, territory, and permission scope.

## Verification still required

- Test standalone navigation and playback in a normal browser tab on GitHub Pages.
- Test host-only playback with a real Free4Talk room owner and no guests.
- Test that guests cannot search, change titles, play, pause, or seek.
- Test owner + multiple guests with two or more real clients, including a late-joining guest.
- Confirm guests automatically begin following the owner's active movie and remain synchronized.
- Confirm all clients pause and mute app media in Free4Talk MINIMIZED mode.
