import { describe, expect, it } from "vitest";
import { resolvePlaybackSourceById } from "./catalog";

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
