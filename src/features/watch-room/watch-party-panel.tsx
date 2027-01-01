import { useState } from "react";
import { Pause, Play, Radio, RotateCcw, Users } from "lucide-react";
import { useFree4TalkStore } from "../../integrations/free4talk/store";
import { requestPlaybackChange, startWatchParty } from "./controller";
import { useWatchRoomStore } from "./store";

interface Props { movieId: number; title: string; }

export function WatchPartyPanel({ movieId, title }: Props) {
  const participant = useFree4TalkStore((state) => state.participant);
  const room = useWatchRoomStore();
  const [seekValue, setSeekValue] = useState("0");
  const isOwner = participant?.role === "OWNER";

  if (!room.sessionId || !room.playback) {
    return <section className="watch-party-panel" aria-label="Watch party">
      <div className="watch-party-heading"><Radio size={18} /><div><strong>Watch together</strong><span>Start a shared room for this movie.</span></div></div>
      <button className="primary-button watch-party-action" disabled={!isOwner} onClick={() => startWatchParty(movieId)}>
        <Users size={16} /> {isOwner ? "Start watch party" : "Waiting for room owner"}
      </button>
      {room.lastError && <p className="watch-party-error" role="alert">{room.lastError}</p>}
      {!participant && <p className="watch-party-note">Open this app inside a Free4Talk room to start a watch party.</p>}
    </section>;
  }

  const playback = room.playback;
  const send = (action: "PLAY" | "PAUSE") => {
    if (isOwner) {
      requestPlaybackChange({ action });
    } else {
      requestPlaybackChange({ action });
    }
  };

  return <section className="watch-party-panel" aria-label="Watch party controls">
    <div className="watch-party-heading"><Radio size={18} /><div><strong>Watch party active</strong><span>{title} · {isOwner ? "Host" : "Guest"}</span></div><span className="watch-party-live">LIVE ROOM</span></div>
    <div className="watch-party-status"><span>{playback.status === "PLAYING" ? "Playing" : "Paused"}</span><span>Movie ID {playback.movieId}</span><span>Sync revision {room.revision}</span></div>
    <div className="watch-party-controls">
      <button className="secondary-button" onClick={() => send(playback.status === "PLAYING" ? "PAUSE" : "PLAY")} aria-label={playback.status === "PLAYING" ? "Pause shared playback" : "Play shared playback"}>
        {playback.status === "PLAYING" ? <Pause size={16} /> : <Play size={16} />}{playback.status === "PLAYING" ? "Pause" : "Play"}
      </button>
      <label className="watch-party-seek"><span>Seek position (seconds)</span><input inputMode="decimal" type="number" min="0" step="1" value={seekValue} onChange={(event) => setSeekValue(event.target.value)} /></label>
      <button className="secondary-button" onClick={() => requestPlaybackChange({ action: "SEEK", currentTime: Number(seekValue) })} disabled={!Number.isFinite(Number(seekValue)) || Number(seekValue) < 0}> <RotateCcw size={15} /> Seek</button>
    </div>
    <p className="watch-party-note">{isOwner ? "Your actions update the shared room state." : "Playback changes are sent to the host for approval and synchronization."} Media playback controls will connect in the next step.</p>
  </section>;
}
