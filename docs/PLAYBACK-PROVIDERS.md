# Playback provider architecture

## Current scope

The application has a provider boundary and a guarded HTML5 video adapter. The curated catalog currently contains Big Buck Bunny, an openly licensed Blender Foundation film under CC BY 3.0. Metadata providers such as TMDB are not streaming providers and do not grant playback rights.

A source is eligible only when all of the following are true:

- The source metadata passes the Zod schema.
- The provider is registered and supports its declared MIME type.
- The media URL uses HTTPS and has no embedded credentials.
- The exact media hostname is listed in `VITE_AUTHORIZED_MEDIA_HOSTS`.
- A rights status, HTTPS evidence URL, and review timestamp are present.

The hostname list is an allowlist, not proof of copyright permission. Each source still requires a human licensing/public-domain review and retained evidence. The evidence URL is documentation, not an automated legal determination.

## Configuration

Set `VITE_AUTHORIZED_MEDIA_HOSTS` to a comma-separated list of exact hostnames only after reviewing the host and its content. Example syntax:

```dotenv
VITE_AUTHORIZED_MEDIA_HOSTS=media.example.org,cdn.example.net
```

Do not use wildcards. This variable is public frontend configuration, not a secret. Do not add a hostname unless the catalog has documented permission to use the specific media.

## Adding a source

Create a catalog entry matching `PlaybackSource` in `src/integrations/playback/types.ts`. Keep source entries separate from TMDB metadata. Include the movie ID, media URL, MIME type, label, rights status, evidence URL, and review date. Do not infer a media URL from a movie homepage, trailer, search result, or metadata response.

## Providers

The initial registry contains the native HTML5 provider only. The player handles browser playback errors and pauses/mutes when Free4Talk enters minimized display mode. Additional providers must implement the same provider contract and undergo URL, origin, rights, and iframe security review before registration.

## Important limitations

- Host allowlisting is not DRM, authentication, or license verification.
- A publicly reachable URL is not necessarily authorized for redistribution or embedding.
- This player currently supports direct browser-playable media only; it does not implement HLS/DASH, DRM, subtitles, or adaptive bitrate selection.
- The bundled source manifest includes only entries with title-level evidence, explicit permission scope, required attribution, and exact approved media hosts.
