import { describe, expect, it } from "vitest";
import { validatePlaybackSource } from "./security";

const source = {
  id: "sample-1",
  movieId: 123,
  providerId: "html5" as const,
  mediaUrl: "https://media.example.org/film.mp4",
  mimeType: "video/mp4",
  label: "Authorized sample",
  rights: {
    status: "authorized" as const,
    evidenceUrl: "https://rights.example.org/license/123",
    reviewedAt: "2026-12-01T00:00:00.000Z",
    territories: ["US"],
  },
};

describe("playback source validation", () => {
  it("accepts HTTPS sources on an explicitly approved host with rights evidence", () => {
    expect(validatePlaybackSource(source, ["media.example.org"]).valid).toBe(
      true,
    );
  });

  it("rejects hosts not explicitly approved", () => {
    expect(validatePlaybackSource(source, ["other.example.org"]).code).toBe(
      "HOST_NOT_ALLOWED",
    );
  });

  it("rejects insecure media URLs", () => {
    expect(
      validatePlaybackSource(
        { ...source, mediaUrl: "http://media.example.org/film.mp4" },
        ["media.example.org"],
      ).valid,
    ).toBe(false);
  });

  it("rejects URLs with embedded credentials", () => {
    expect(
      validatePlaybackSource(
        { ...source, mediaUrl: "https://user:pass@media.example.org/film.mp4" },
        ["media.example.org"],
      ).code,
    ).toBe("INVALID_SOURCE");
  });

  it("rejects a source without documented rights", () => {
    const unlicensed = {
      id: source.id,
      movieId: source.movieId,
      providerId: source.providerId,
      mediaUrl: source.mediaUrl,
      mimeType: source.mimeType,
      label: source.label,
    };
    expect(validatePlaybackSource(unlicensed, ["media.example.org"]).code).toBe(
      "INVALID_SOURCE",
    );
  });

  it("does not accept wildcard or suffix host matches", () => {
    expect(validatePlaybackSource(source, [".example.org"]).code).toBe(
      "HOST_NOT_ALLOWED",
    );
    expect(validatePlaybackSource(source, ["example.org"]).code).toBe(
      "HOST_NOT_ALLOWED",
    );
  });
});
