import { z } from "zod";

const tmdbMovieSchema = z.object({
  id: z.number().int().positive(),
  title: z.string(),
  original_title: z.string().optional().default(""),
  overview: z.string().optional().default(""),
  poster_path: z.string().nullable().optional().default(null),
  backdrop_path: z.string().nullable().optional().default(null),
  release_date: z.string().optional().default(""),
  vote_average: z.number().optional().default(0),
  vote_count: z.number().int().optional().default(0),
  genre_ids: z.array(z.number().int()).optional().default([]),
  original_language: z.string().optional().default(""),
  popularity: z.number().optional().default(0)
});

export const tmdbMoviePageSchema = z.object({
  page: z.number().int().positive(),
  total_pages: z.number().int().nonnegative(),
  total_results: z.number().int().nonnegative(),
  results: z.array(tmdbMovieSchema)
});

export const tmdbGenreListSchema = z.object({
  genres: z.array(z.object({
    id: z.number().int().positive(),
    name: z.string().min(1)
  }))
});

export const tmdbMovieDetailsSchema = z.object({
  id: z.number().int().positive(),
  title: z.string(),
  original_title: z.string().optional().default(""),
  overview: z.string().optional().default(""),
  poster_path: z.string().nullable().optional().default(null),
  backdrop_path: z.string().nullable().optional().default(null),
  release_date: z.string().optional().default(""),
  vote_average: z.number().optional().default(0),
  vote_count: z.number().int().optional().default(0),
  genres: z.array(z.object({ id: z.number().int(), name: z.string() })).default([]),
  original_language: z.string().optional().default(""),
  popularity: z.number().optional().default(0),
  runtime: z.number().nullable().optional().default(null),
  status: z.string().optional().default(""),
  tagline: z.string().optional().default(""),
  homepage: z.string().nullable().optional().default(null),
  budget: z.number().optional().default(0),
  revenue: z.number().optional().default(0)
});

export type TmdbMovie = z.infer<typeof tmdbMovieSchema>;
