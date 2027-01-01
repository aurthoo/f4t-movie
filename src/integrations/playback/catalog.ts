import { playbackCatalogSchema, type PlaybackCatalogEntry } from "./catalog-schema";
import { validatePlaybackSource } from "./security";
import type { PlaybackSource } from "./types";

/**
 * Static, review-controlled catalog. Keep empty until individual titles have
 * documented rights and the media host has been explicitly approved.
 */
export const playbackCatalog: readonly PlaybackCatalogEntry[] = Object.freeze([]);

export type PlaybackCatalogResult =
  | { status: "available"; sources: PlaybackCatalogEntry[] }
  | { status: "unavailable"; reason: "no-reviewed-source" };

export function parsePlaybackCatalog(input: unknown): PlaybackCatalogEntry[] {
  return playbackCatalogSchema.parse(input);
}

export function getPlaybackSourcesForMovie(
  movieId: number,
  allowedHosts: readonly string[],
  catalog: readonly PlaybackCatalogEntry[] = playbackCatalog,
): PlaybackCatalogResult {
  if (!Number.isSafeInteger(movieId) || movieId <= 0) {
    return { status: "unavailable", reason: "no-reviewed-source" };
  }

  const candidates = catalog.filter((entry) => entry.movieId === movieId);
  const sources = candidates.filter((entry) => {
    const validation = validatePlaybackSource(entry as PlaybackSource, allowedHosts);
    return validation.valid && entry.rights.permissionScope !== undefined;
  });

  return sources.length > 0
    ? { status: "available", sources: [...sources] }
    : { status: "unavailable", reason: "no-reviewed-source" };
}
