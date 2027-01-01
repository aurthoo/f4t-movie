import { describe, expect, it } from "vitest";
import { getPlaybackSourcesForMovie, parsePlaybackCatalog } from "./catalog";
import type { PlaybackCatalogEntry } from "./catalog-schema";

const approvedEntry: PlaybackCatalogEntry = {
  id: "catalog-sample-001",
  movieId: 123,
  providerId: "html5",
  mediaUrl: "https://media.example.org/film.mp4",
  mimeType: "video/mp4",
  label: "Reviewed sample",
  rights: {
    status: "authorized",
    evidenceUrl: "https://rights.example.org/permission/123",
    reviewedAt: "2026-12-20T00:00:00.000Z",
    territories: ["US"],
    permissionScope: "streaming-and-embedding",
    reviewNotes: "Written permission explicitly allows streaming and embedding of this title.",
    reviewedBy: "catalog-review",
  },
};

describe("playback catalog", () => {
  it("parses an explicitly reviewed catalog entry", () => {
    expect(parsePlaybackCatalog([approvedEntry])).toHaveLength(1);
  });

  it("rejects entries missing a permission scope or review notes", () => {
    const rights = {
      status: approvedEntry.rights.status,
      evidenceUrl: approvedEntry.rights.evidenceUrl,
      reviewedAt: approvedEntry.rights.reviewedAt,
      territories: approvedEntry.rights.territories,
    };
    expect(() => parsePlaybackCatalog([{ ...approvedEntry, rights }])).toThrow();
  });

  it("rejects duplicate source IDs", () => {
    expect(() => parsePlaybackCatalog([approvedEntry, approvedEntry])).toThrow();
  });

  it("returns a source only when its exact media host is approved", () => {
    expect(getPlaybackSourcesForMovie(123, ["media.example.org"], [approvedEntry]).status).toBe("available");
    expect(getPlaybackSourcesForMovie(123, ["example.org"], [approvedEntry]).status).toBe("unavailable");
  });

  it("returns an explicit unavailable result for movies without reviewed sources", () => {
    expect(getPlaybackSourcesForMovie(999, ["media.example.org"], [approvedEntry])).toEqual({
      status: "unavailable",
      reason: "no-reviewed-source",
    });
  });

  it("does not resolve invalid movie IDs", () => {
    expect(getPlaybackSourcesForMovie(0, ["media.example.org"], [approvedEntry]).status).toBe("unavailable");
  });
});
