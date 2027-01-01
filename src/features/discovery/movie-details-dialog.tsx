import { useEffect } from "react";
import { Star, X, Clock, CalendarDays, ExternalLink } from "lucide-react";
import { getTmdbImageUrl, type Movie } from "../../integrations/metadata";
import { useMovieDetails, useMovieRecommendations } from "./hooks";
import { MovieCard } from "./movie-card";
import { useFree4TalkStore } from "../../integrations/free4talk/store";
import { PlaybackSourcePanel } from "../playback/playback-source-panel";
import { WatchPartyPanel } from "../watch-room/watch-party-panel";

interface Props { movie: Movie | null; onClose: () => void; onSelectMovie: (movie: Movie) => void; }

export function MovieDetailsDialog({ movie, onClose, onSelectMovie }: Props) {
  const displayMode = useFree4TalkStore((state) => state.displayMode);
  const isFree4TalkConnected = useFree4TalkStore((state) => state.connected);
  const details = useMovieDetails(movie?.id ?? null);
  const recommendations = useMovieRecommendations(movie?.id ?? null);

  useEffect(() => {
    if (!movie) return;
    const previousActiveElement = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    const dialog = document.querySelector<HTMLElement>(".details-dialog");
    const closeButton = dialog?.querySelector<HTMLButtonElement>(".details-close");
    document.body.style.overflow = "hidden";
    closeButton?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab" || !dialog) return;
      const focusable = [...dialog.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )].filter((element) => element.offsetParent !== null);
      if (focusable.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previousActiveElement?.focus();
    };
  }, [movie, onClose]);

  if (!movie) return null;
  const item = details.data;
  const backdrop = getTmdbImageUrl(item?.backdropPath ?? movie.backdropPath, "w780");
  return (
    <div className="details-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="details-dialog" role="dialog" aria-modal="true" aria-labelledby="movie-details-title" tabIndex={-1}>
        <button className="details-close" onClick={onClose} aria-label="Close movie details"><X size={20} /></button>
        {backdrop && <div className="details-backdrop-image" style={{ backgroundImage: `linear-gradient(0deg,#111 0%,#1119 65%,#1113),url("${backdrop}")` }} />}
        <div className="details-content">
          {details.isLoading ? <p className="details-loading" role="status">Loading movie details…</p> : details.isError ? <p className="details-loading" role="alert">Unable to load full details. Showing available catalog information.</p> : null}
          <span className="section-kicker">MOVIE DETAILS</span>
          <h2 id="movie-details-title">{item?.title ?? movie.title}</h2>
          {item?.tagline && <p className="details-tagline">{item.tagline}</p>}
          <div className="details-meta">
            <span><Star size={14} fill="currentColor" /> {(item?.voteAverage ?? movie.voteAverage).toFixed(1)} / 10</span>
            {item?.runtime && <span><Clock size={14} /> {item.runtime} min</span>}
            <span><CalendarDays size={14} /> {(item?.releaseDate ?? movie.releaseDate)?.slice(0,4) || "Release date TBA"}</span>
          </div>
          <div className="details-genres">{(item?.genres ?? []).map((genre) => <span key={genre.id}>{genre.name}</span>)}</div>
          <h3>Overview</h3>
          <p className="details-overview" id="movie-details-overview">{item?.overview || movie.overview || "No synopsis is available for this title."}</p>
          {isFree4TalkConnected ? (
            <WatchPartyPanel movieId={movie.id} title={item?.title ?? movie.title} />
          ) : (
            <p className="standalone-viewing-note" role="note">Standalone viewing · no Free4Talk room is required. Choose an authorized source below when one is available.</p>
          )}
          <PlaybackSourcePanel movieId={movie.id} title={item?.title ?? movie.title} displayMode={displayMode} />
          {item?.homepage && <a className="details-homepage" href={item.homepage} target="_blank" rel="noreferrer">Official movie website <ExternalLink size={13} /></a>}
          <div className="details-recommendations">
            <h3>You might also like</h3>
            {recommendations.isLoading ? <p className="details-loading">Finding similar movies…</p> : recommendations.data?.results.length ? (
              <div className="movie-grid">{recommendations.data.results.slice(0,4).map((suggestion) => <MovieCard key={suggestion.id} movie={suggestion} onSelect={onSelectMovie} />)}</div>
            ) : <p className="details-loading">No recommendations available yet.</p>}
          </div>
        </div>
      </section>
    </div>
  );
}
