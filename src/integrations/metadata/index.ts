export { tmdbCatalog } from "./tmdb.client";
export { MovieCatalogError } from "./types";
export type { Movie, MovieCatalogProvider, MovieGenre, MoviePage, MovieDetails } from "./types";

export function getTmdbImageUrl(
  path: string | null,
  size: "w342" | "w500" | "w780" | "original" = "w500"
): string | null {
  if (!path || !path.startsWith("/")) return null;
  return `https://image.tmdb.org/t/p/${size}${path}`;
}
