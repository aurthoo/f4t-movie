import { Star } from "lucide-react";
import { getTmdbImageUrl, type Movie } from "../../integrations/metadata";

interface MovieCardProps {
  movie: Movie;
}

export function MovieCard({ movie }: MovieCardProps) {
  const poster = getTmdbImageUrl(movie.posterPath);
  const year = movie.releaseDate?.slice(0, 4);

  return (
    <article className="movie-card">
      <div className="movie-poster">
        {poster ? (
          <img src={poster} alt={`${movie.title} poster`} loading="lazy" />
        ) : (
          <div className="poster-fallback"><span>NO POSTER</span><strong>{movie.title}</strong></div>
        )}
        <div className="poster-overlay">
          <span className="movie-rating"><Star size={12} fill="currentColor" /> {movie.voteAverage.toFixed(1)}</span>
        </div>
      </div>
      <div className="movie-info">
        <h3>{movie.title}</h3>
        <p>{year || "Release date unavailable"} <span>·</span> {movie.originalLanguage.toUpperCase() || "—"}</p>
      </div>
    </article>
  );
}
