import { Film, RefreshCw } from "lucide-react";
import type { Movie } from "../../integrations/metadata";
import { MovieCard } from "./movie-card";

interface MovieGridProps {
  movies: Movie[];
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  isEmpty?: boolean;
  onRetry?: () => void;
}

export function MovieGrid({
  movies,
  isLoading = false,
  isError = false,
  errorMessage,
  isEmpty = false,
  onRetry
}: MovieGridProps) {
  if (isLoading) {
    return <div className="movie-grid" aria-label="Loading movies">{Array.from({ length: 8 }, (_, i) => (
      <div className="movie-skeleton" key={i}><div /><span /><span /></div>
    ))}</div>;
  }

  if (isError) {
    return <div className="catalog-state" role="alert"><Film size={25} /><strong>We couldn't load movies.</strong><p>{errorMessage || "Please check your connection and try again."}</p>{onRetry && <button className="secondary-button" onClick={onRetry}><RefreshCw size={14} /> Try again</button>}</div>;
  }

  if (isEmpty || movies.length === 0) {
    return <div className="catalog-state"><Film size={25} /><strong>No movies found</strong><p>Try another title or a shorter search.</p></div>;
  }

  return <div className="movie-grid">{movies.map((movie) => <MovieCard key={movie.id} movie={movie} />)}</div>;
}
