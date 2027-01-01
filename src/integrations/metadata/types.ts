export interface Movie {
  id: number;
  title: string;
  originalTitle: string;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  releaseDate: string | null;
  voteAverage: number;
  voteCount: number;
  genreIds: number[];
  originalLanguage: string;
  popularity: number;
}

export interface MoviePage {
  page: number;
  totalPages: number;
  totalResults: number;
  results: Movie[];
}

export interface MovieGenre {
  id: number;
  name: string;
}

export interface MovieDetails extends Movie {
  genres: MovieGenre[];
  runtime: number | null;
  status: string;
  tagline: string;
  homepage: string | null;
  budget: number;
  revenue: number;
}

export interface MovieCatalogProvider {
  getTrendingMovies(page?: number): Promise<MoviePage>;
  searchMovies(query: string, page?: number): Promise<MoviePage>;
  getGenres(): Promise<MovieGenre[]>;
  getMovieDetails(id: number): Promise<MovieDetails>;
  getRecommendations(id: number, page?: number): Promise<MoviePage>;
}

export type MovieCatalogErrorCode =
  | "NOT_CONFIGURED"
  | "HTTP_ERROR"
  | "NETWORK_ERROR"
  | "INVALID_RESPONSE";

export class MovieCatalogError extends Error {
  constructor(
    message: string,
    public readonly code: MovieCatalogErrorCode,
    public readonly status?: number
  ) {
    super(message);
    this.name = "MovieCatalogError";
  }
}
