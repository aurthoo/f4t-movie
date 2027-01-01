# Movie metadata integration

## Provider boundary

The discovery feature depends on the `MovieCatalogProvider` contract rather than TMDB-specific response shapes. The current adapter is `tmdbCatalog`; another metadata source can be added without changing the UI or query hooks.

## TMDB configuration

1. Create a TMDB account and request an API key from https://www.themoviedb.org/settings/api.
2. Copy `.env.example` to `.env.local`.
3. Set `VITE_TMDB_API_KEY` to the API v3 key.
4. Restart the Vite development server.

This application is static and browser-based. Vite `VITE_*` variables are embedded in the public JavaScript bundle, so this API key is visible to users. Do not put a private API Read Access Token, personal credential, or any other secret here. A confidential credential would require a server-side proxy, which is intentionally not required by this project.

## API behavior

- Trending: `GET /3/trending/movie/week`
- Search: `GET /3/search/movie` with `include_adult=false`
- Genres: `GET /3/genre/movie/list`
- API responses are validated with Zod before mapping into app-owned types.
- TanStack Query caches trending data for 10 minutes, search for 5 minutes, and genres for 24 hours.
- Search is enabled after two non-whitespace characters.
- Network, authentication, HTTP, and schema errors are surfaced as user-facing messages.

## Artwork and attribution

Poster URLs use the fixed TMDB image host and a validated image path. This product uses the TMDB API but is not endorsed or certified by TMDB. Movie metadata and artwork do not grant rights to stream, distribute, or embed a movie. Playback must use a separately verified public-domain or authorized source.
