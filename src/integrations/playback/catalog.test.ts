import { describe, expect, it } from "vitest";
import { getPlaybackSourcesForMovie, parsePlaybackCatalog, playbackCatalog, resolvePlaybackSourceById } from "./catalog";

describe("resolvePlaybackSourceById", () => {
  const sources = [{ id: "source-a" }, { id: "source-b" }];

  it("returns only the source with the exact host-selected ID", () => {
    expect(resolvePlaybackSourceById(sources, "source-b")).toEqual({ id: "source-b" });
  });

  it("does not fall back when the host has not selected a source", () => {
    expect(resolvePlaybackSourceById(sources, null)).toBeNull();
  });

  it("does not fall back when the host-selected source is missing locally", () => {
    expect(resolvePlaybackSourceById(sources, "source-not-available")).toBeNull();
  });
});


describe("curated playback catalog", () => {
  it("contains the reviewed Big Buck Bunny source with explicit license attribution", () => {
    const result = getPlaybackSourcesForMovie(10378, ["download.blender.org"]);
    expect(result.status).toBe("available");
    if (result.status !== "available") return;
    expect(result.sources).toHaveLength(1);
    expect(result.sources[0].id).toBe("big-buck-bunny-blender-1080p");
    expect(result.sources[0].rights.licenseUrl).toBe("https://creativecommons.org/licenses/by/3.0/");
    expect(result.sources[0].rights.attributionText).toContain("Blender Foundation");
  });

  it("does not expose the source when its exact media host is not approved", () => {
    expect(getPlaybackSourcesForMovie(10378, ["media.example.org"]).status).toBe("unavailable");
  });

  it("validates the complete catalog against its strict rights and attribution schema", () => {
    expect(parsePlaybackCatalog(playbackCatalog)).toHaveLength(1);
    expect(playbackCatalog[0].rights.permissionScope).toBe("streaming-and-embedding");
    expect(playbackCatalog[0].rights.reviewNotes.length).toBeGreaterThan(20);
  });

  it("keeps catalog IDs unique", () => {
    expect(new Set(playbackCatalog.map((source) => source.id)).size).toBe(playbackCatalog.length);
  });
});
