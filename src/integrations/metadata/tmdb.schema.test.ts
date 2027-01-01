import { describe, expect, it } from "vitest";
import { tmdbGenreListSchema, tmdbMoviePageSchema } from "./tmdb.schema";
import { getTmdbImageUrl } from "./index";

describe("TMDB response schemas", () => {
  it("accepts and normalizes an optional movie field set", () => {
    const parsed = tmdbMoviePageSchema.safeParse({
      page: 1,
      total_pages: 1,
      total_results: 1,
      results: [{
        id: 42,
        title: "A Sample Film",
        poster_path: null,
        vote_average: 7.5
      }]
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.results[0]?.original_title).toBe("");
      expect(parsed.data.results[0]?.genre_ids).toEqual([]);
      expect(parsed.data.results[0]?.poster_path).toBeNull();
    }
  });

  it("rejects malformed movie results", () => {
    expect(tmdbMoviePageSchema.safeParse({
      page: 1,
      total_pages: 1,
      total_results: 1,
      results: [{ id: "not-a-number", title: "Broken" }]
    }).success).toBe(false);
  });

  it("validates genre payloads", () => {
    expect(tmdbGenreListSchema.safeParse({ genres: [{ id: 28, name: "Action" }] }).success).toBe(true);
    expect(tmdbGenreListSchema.safeParse({ genres: [{ id: -1, name: "" }] }).success).toBe(false);
  });
});

describe("TMDB image URL helper", () => {
  it("builds URLs only for slash-prefixed TMDB image paths", () => {
    expect(getTmdbImageUrl("/poster.jpg")).toBe("https://image.tmdb.org/t/p/w500/poster.jpg");
    expect(getTmdbImageUrl(null)).toBeNull();
    expect(getTmdbImageUrl("https://attacker.example/poster.jpg")).toBeNull();
  });
});
