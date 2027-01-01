import { Film, Radio, WifiOff } from "lucide-react";
import { useFree4TalkStore } from "../../integrations/free4talk/store";
import { useMovieDetails } from "../discovery/hooks";
import { PlaybackSourcePanel } from "../playback/playback-source-panel";
import { useWatchRoomStore } from "./store";

/** Guest-only surface: no discovery/search or playback-control affordances. */
export function GuestWatchView() {
  const displayMode = useFree4TalkStore((state) => state.displayMode);
  const room = useWatchRoomStore();
  const movieId = room.playback?.movieId ?? null;
  const details = useMovieDetails(movieId);

  return (
    <main className={`app-shell ${displayMode === "MINIMIZED" ? "is-minimized" : ""}`}>
      <header className="topbar">
        <a className="brand" href="#home" aria-label="Movie home">
          <span className="brand-mark"><Film size={21} /></span>
          <span>movie<span className="brand-dot">.</span></span>
        </a>
        <div className="topbar-actions">
          <div className="connection-pill"><span className={`status-dot ${room.status === "WAITING" ? "" : "is-online"}`} /> {room.status === "WAITING" ? "Reconnecting to host" : "Room connected"}</div>
        </div>
      </header>
      <section className="guest-watch-shell" aria-live="polite">
        <div className="guest-watch-heading"><Radio size={20} /><span className="section-kicker">FREE4TALK ROOM · WATCH ONLY</span></div>
        {room.status === "WAITING" && room.playback && (
          <div className="watch-party-note" role="status"><WifiOff size={16} /> The host is temporarily unavailable. This page will resume when the host reconnects.</div>
        )}
        {!room.playback ? (
          <div className="catalog-state guest-waiting">
            <Radio size={28} />
            <strong>Waiting for the host</strong>
            <p>The host chooses the movie and controls playback. When the host starts a movie, it will appear here automatically.</p>
          </div>
        ) : (
          <>
            <div className="guest-now-playing">
              <span className="section-kicker">{room.status === "WAITING" ? "WAITING FOR HOST" : room.playback.status === "PLAYING" ? "NOW PLAYING" : "HOST HAS PAUSED"}</span>
              <h1>{details.data?.title ?? `Movie #${movieId}`}</h1>
              <p>{room.status === "WAITING"
                ? "Playback is paused locally until the host's latest state is restored."
                : room.playback.status === "PLAYING"
                  ? "You're watching the host's shared movie. Playback stays synchronized with the host."
                  : "The host has paused playback. You can resume watching when the host presses play."}</p>
              {details.data?.overview && <p className="guest-movie-overview">{details.data.overview}</p>}
            </div>
            {details.isLoading && <p className="details-loading">Loading movie information…</p>}
            {details.isError && <p className="details-loading" role="status">Movie information is unavailable; checking authorized playback sources directly.</p>}
            {room.status !== "WAITING" && <PlaybackSourcePanel movieId={movieId!} title={details.data?.title ?? `Movie #${movieId}`} displayMode={displayMode} readOnly />}
          </>
        )}
        {room.lastError && <p className="watch-party-note" role="status">{room.lastError}</p>}
      </section>
      <footer className="footer"><span className="brand small"><span className="brand-mark"><Film size={16} /></span> movie<span className="brand-dot">.</span></span><span>Host-controlled · guest viewing only</span></footer>
    </main>
  );
}
