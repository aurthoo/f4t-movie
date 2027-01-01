import { playbackCatalogSchema, type PlaybackCatalogEntry } from "./catalog-schema";
import { validatePlaybackSource } from "./security";

/**
 * Static, review-controlled catalog. Every entry must carry title-specific
 * rights evidence, license scope, attribution, and an explicitly approved host.
 */
export const playbackCatalog: readonly PlaybackCatalogEntry[] = Object.freeze([
  {
    id: "big-buck-bunny-blender-1080p",
    movieId: 10378,
    providerId: "html5",
    mediaUrl: "https://download.blender.org/demo/movies/BBB/bbb_sunflower_1080p_60fps_normal.mp4",
    mimeType: "video/mp4",
    label: "Blender Foundation · 1080p",
    rights: {
      status: "authorized",
      evidenceUrl: "https://peach.blender.org/about/",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/",
      attributionText: "Big Buck Bunny — © copyright 2008, Blender Foundation / www.bigbuckbunny.org. Licensed under Creative Commons Attribution 3.0 (CC BY 3.0). The complete film must retain its full ending credits roll.",
      reviewedAt: "2027-01-01T00:00:00.000Z",
      permissionScope: "streaming-and-embedding",
      reviewNotes: "The Blender Foundation's official Peach project page states that the film and project results are licensed under CC BY 3.0 and explicitly permits screening or broadcasting the entire movie when the complete credits roll is included at the end. The media URL is the official Blender download host and points to the Big Buck Bunny 1080p MP4 release. Do not remove or trim the ending credits. Blender and other project logos/trademarks are excluded from the license.",
      reviewedBy: "F4T Movie project review"
    }
  }
]);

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
