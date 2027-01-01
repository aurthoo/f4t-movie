import { playbackCatalogSchema, type PlaybackCatalogEntry } from "./catalog-schema";
import { validatePlaybackSource } from "./security";

/**
 * Static, review-controlled catalog. Keep empty until individual titles have
 * documented rights and the media host has been explicitly approved.
 */
export const playbackCatalog: readonly PlaybackCatalogEntry[] = Object.freeze([]);

export type PlaybackCatalogResult =
  | { status: "available"; sources: PlaybackCatalogEntry[] }
  | { status: "unavailable"; reason: "no-reviewed-source" };

/** Resolve only an exact source ID; null or an unknown ID never falls back. */
export function resolvePlaybackSourceById<T extends { id: string }>(
  sources: readonly T[],
  sourceId: string | null,
): T | null {
  if (!sourceId) return null;
  return sources.find((source) => source.id === sourceId) ?? null;
}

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
    const rights = {
      status: entry.rights.status,
      evidenceUrl: entry.rights.evidenceUrl,
      reviewedAt: entry.rights.reviewedAt,
      territories: entry.rights.territories,
    };
    const source = {
      id: entry.id,
      movieId: entry.movieId,
      providerId: entry.providerId,
      mediaUrl: entry.mediaUrl,
      mimeType: entry.mimeType,
      label: entry.label,
      rights,
    };
    return validatePlaybackSource(source, allowedHosts).valid;
  });

  return sources.length > 0
    ? { status: "available", sources: [...sources] }
    : { status: "unavailable", reason: "no-reviewed-source" };
}
