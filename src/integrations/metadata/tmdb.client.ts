import { tmdbGenreListSchema, tmdbMovieDetailsSchema, tmdbMoviePageSchema } from "./tmdb.schema";
import { MovieCatalogError, type Movie, type MovieCatalogProvider, type MovieDetails, type MovieGenre, type MoviePage } from "./types";

const API_BASE_URL = "https://api.themoviedb.org/3";
const API_KEY = import.meta.env.VITE_TMDB_API_KEY?.trim();

function mapMovie(movie: {
  id: number; title: string; original_title: string; overview: string;
  poster_path: string | null; backdrop_path: string | null; release_date: string;
  vote_average: number; vote_count: number; genre_ids: number[];
  original_language: string; popularity: number;
}): Movie {
  return {
    id: movie.id, title: movie.title, originalTitle: movie.original_title,
    overview: movie.overview, posterPath: movie.poster_path, backdropPath: movie.backdrop_path,
    releaseDate: movie.release_date || null, voteAverage: movie.vote_average,
    voteCount: movie.vote_count, genreIds: movie.genre_ids,
    originalLanguage: movie.original_language, popularity: movie.popularity
  };
}

async function request<T>(
  path: string,
  schema: { safeParse: (input: unknown) => { success: true; data: T } | { success: false } },
  params: Record<string, string> = {},
  signal?: AbortSignal
): Promise<T> {
  if (!API_KEY) throw new MovieCatalogError(
    "Movie discovery is not configured yet. Add VITE_TMDB_API_KEY to your local environment.",
    "NOT_CONFIGURED"
  );

  const url = new URL(`${API_BASE_URL}${path}`);
  url.searchParams.set("api_key", API_KEY);
  url.searchParams.set("language", "en-US");
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);

  let response: Response;
  try {
    response = await fetch(url, { signal, headers: { Accept: "application/json" } });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new MovieCatalogError("Could not reach the movie catalog. Check your connection and try again.", "NETWORK_ERROR");
  }

  if (!response.ok) throw new MovieCatalogError(
    response.status === 401
      ? "TMDB rejected the API key. Check the VITE_TMDB_API_KEY configuration."
      : `Movie catalog request failed (${response.status}). Please try again.`,
    "HTTP_ERROR", response.status
  );

  let payload: unknown;
  try { payload = await response.json(); }
  catch { throw new MovieCatalogError("The movie catalog returned unreadable data.", "INVALID_RESPONSE"); }

  const parsed = schema.safeParse(payload);
  if (!parsed.success) throw new MovieCatalogError("The movie catalog response format was unexpected.", "INVALID_RESPONSE");
  return parsed.data;
}

function mapPage(data: { page: number; total_pages: number; total_results: number; results: Parameters<typeof mapMovie>[0][] }): MoviePage {
  return { page: data.page, totalPages: data.total_pages, totalResults: data.total_results, results: data.results.map(mapMovie) };
}

export const tmdbCatalog: MovieCatalogProvider = {
  async getTrendingMovies(page = 1, signal?: AbortSignal) {
    return mapPage(await request("/trending/movie/week", tmdbMoviePageSchema, { page: String(page) }, signal));
  },
  async searchMovies(query: string, page = 1, signal?: AbortSignal) {
    return mapPage(await request("/search/movie", tmdbMoviePageSchema, { query, page: String(page), include_adult: "false" }, signal));
  },
  async getGenres() {
    return (await request("/genre/movie/list", tmdbGenreListSchema)).genres;
  },
  async getMovieDetails(id: number): Promise<MovieDetails> {
    const movie = await request(`/movie/${id}`, tmdbMovieDetailsSchema);
    return {
      id: movie.id, title: movie.title, originalTitle: movie.original_title,
      overview: movie.overview, posterPath: movie.poster_path, backdropPath: movie.backdrop_path,
      releaseDate: movie.release_date || null, voteAverage: movie.vote_average,
      voteCount: movie.vote_count, genreIds: movie.genres.map((genre) => genre.id),
      originalLanguage: movie.original_language, popularity: movie.popularity,
      genres: movie.genres, runtime: movie.runtime, status: movie.status, tagline: movie.tagline,
      homepage: movie.homepage, budget: movie.budget, revenue: movie.revenue
    };
  },
  async getRecommendations(id: number, page = 1, signal?: AbortSignal) {
    return mapPage(await request(`/movie/${id}/recommendations`, tmdbMoviePageSchema, { page: String(page) }, signal));
  }
};
