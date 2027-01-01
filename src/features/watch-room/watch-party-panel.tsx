import { useState } from "react";
import { Pause, Play, Radio, RotateCcw, Users } from "lucide-react";
import { useFree4TalkStore } from "../../integrations/free4talk/store";
import { endWatchParty, requestPlaybackChange, startWatchParty } from "./controller";
import { useWatchRoomStore } from "./store";
import { getWatchRoomReadiness, getWatchRoomReadinessMessage } from "./readiness";

interface Props { movieId: number; title: string; }

export function WatchPartyPanel({ movieId, title }: Props) {
  const participant = useFree4TalkStore((state) => state.participant);
  const ready = useFree4TalkStore((state) => state.ready);
  const participants = useFree4TalkStore((state) => state.participants);
  const room = useWatchRoomStore();
  const readiness = getWatchRoomReadiness({ ready, participant, participants });
  const readinessMessage = getWatchRoomReadinessMessage(readiness);
  const [seekValue, setSeekValue] = useState("0");
  const isOwner = participant?.role === "OWNER";

  if (!room.sessionId || !room.playback) {
    return <section className="watch-party-panel" aria-label="Watch party">
      <div className="watch-party-heading"><Radio size={18} /><div><strong>Watch together</strong><span>Start a shared room for this movie.</span></div></div>
      <button className="primary-button watch-party-action" disabled={!isOwner || readiness !== "READY"} onClick={() => startWatchParty(movieId)}>
        <Users size={16} /> {isOwner ? (readiness === "READY" ? "Start watch party" : "Preparing Free4Talk room…") : "Waiting for room owner"}
      </button>
      {room.lastError && <p className="watch-party-error" role="alert">{room.lastError}</p>}
      {readinessMessage && <p className="watch-party-note" role="status">{readinessMessage}</p>}
    </section>;
  }

  const playback = room.playback;
  const isCurrentMovie = playback.movieId === movieId;
  const send = (action: "PLAY" | "PAUSE") => requestPlaybackChange({ action });

  return <section className="watch-party-panel" aria-label="Watch party controls">
    <div className="watch-party-heading"><Radio size={18} /><div><strong>Watch party active</strong><span>{isCurrentMovie ? title : `Movie ${playback.movieId} is active`} · {isOwner ? "Host" : "Guest"}</span></div><span className="watch-party-live">LIVE ROOM</span></div>
    {!isCurrentMovie && <div className="watch-party-note" role="status">This room is synchronized to another movie. Switch the shared room before using this title.</div>}
    {isOwner && !isCurrentMovie && <button className="secondary-button" onClick={() => requestPlaybackChange({ action: "CHANGE_MOVIE", movieId })}>Switch room to {title}</button>}
    <div className="watch-party-status"><span>{playback.status === "PLAYING" ? "Playing" : "Paused"}</span><span>Movie ID {playback.movieId}</span><span>Sync revision {room.revision}</span></div>
    {isOwner && <div className="watch-party-controls">
      <button className="secondary-button" disabled={!isCurrentMovie} onClick={() => send(playback.status === "PLAYING" ? "PAUSE" : "PLAY")} aria-label={playback.status === "PLAYING" ? "Pause shared playback" : "Play shared playback"}>
        {playback.status === "PLAYING" ? <Pause size={16} /> : <Play size={16} />}{playback.status === "PLAYING" ? "Pause" : "Play"}
      </button>
      <label className="watch-party-seek"><span>Seek position (seconds)</span><input inputMode="decimal" type="number" min="0" step="1" value={seekValue} onChange={(event) => setSeekValue(event.target.value)} /></label>
      <button className="secondary-button" onClick={() => requestPlaybackChange({ action: "SEEK", currentTime: Number(seekValue) })} disabled={!isCurrentMovie || !Number.isFinite(Number(seekValue)) || Number(seekValue) < 0}> <RotateCcw size={15} /> Seek</button>
    </div>}
    <p className="watch-party-note">{isOwner ? "Only you can search, select, play, pause, or seek the room movie. Guests can only watch." : "Watch-only mode: playback follows the host. You cannot change the movie or control playback."}</p>
    {isOwner && <button className="secondary-button watch-party-end" onClick={() => endWatchParty("OWNER_ENDED")}>End watch party</button>}
  </section>;
}
