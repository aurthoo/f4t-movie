import { useMemo, useRef, useState } from "react";
import { AlertCircle, PlayCircle } from "lucide-react";
import { getAuthorizedMediaHosts, getPlaybackProvider, validatePlaybackSource, type PlaybackSource } from "../../integrations/playback";
import type { DisplayMode } from "../../integrations/free4talk/types";
import { useWatchPartyMediaSync } from "../watch-room/use-watch-party-media-sync";

interface MoviePlayerProps {
  source: PlaybackSource;
  displayMode: DisplayMode;
  allowedHosts?: readonly string[];
  title: string;
}

export function MoviePlayer({ source, displayMode, allowedHosts = getAuthorizedMediaHosts(), title }: MoviePlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasPlaybackError, setHasPlaybackError] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const validation = useMemo(() => validatePlaybackSource(source, allowedHosts), [source, allowedHosts]);
  const provider = getPlaybackProvider(source.providerId);
  const supported = Boolean(provider?.supports(source));
  const sync = useWatchPartyMediaSync(videoRef, source.movieId, displayMode);

  if (!validation.valid) {
    return <div className="player-state" role="alert"><AlertCircle size={20} /><strong>Playback source unavailable</strong><p>{validation.message}</p></div>;
  }

  if (!provider || !supported) {
    return <div className="player-state" role="alert"><AlertCircle size={20} /><strong>Unsupported playback provider</strong><p>This source cannot be played by the available player.</p></div>;
  }

  return (
    <section className="movie-player" aria-label={`Player for ${title}`}>
      <div className="movie-player-frame">
        <video
          ref={videoRef}
          src={source.mediaUrl}
          controls={sync.controlsEnabled}
          playsInline
          preload="metadata"
          aria-label={title}
          onCanPlay={() => { setIsReady(true); setHasPlaybackError(false); }}
          onError={() => setHasPlaybackError(true)}
          onEmptied={() => setIsReady(false)}
          onPlay={sync.onPlay}
          onPause={sync.onPause}
          onSeeked={sync.onSeeked}
          onTimeUpdate={sync.onTimeUpdate}
        >
          Your browser does not support HTML5 video.
        </video>
        {!isReady && !hasPlaybackError && <div className="player-overlay" aria-hidden="true"><PlayCircle size={38} /></div>}
        {sync.needsUserGesture && displayMode !== "MINIMIZED" && (
          <button type="button" className="player-resume-button" onClick={() => void sync.resumePlayback()}>
            <PlayCircle size={19} /> Tap to resume synchronized playback
          </button>
        )}
        {hasPlaybackError && <div className="player-error" role="alert"><AlertCircle size={18} /><span>Unable to play this source. Try another authorized source.</span></div>}
      </div>
      {sync.isMatchingRoom && <p className="player-sync-status" role="status">Watch party synchronization is active for this title.</p>}
      <p className="player-rights">Playback source: {source.label}. Rights evidence: <a href={source.rights.evidenceUrl} target="_blank" rel="noreferrer">view documentation</a>{source.rights.licenseUrl && <> · <a href={source.rights.licenseUrl} target="_blank" rel="noreferrer">license</a></>}.</p>
      {source.rights.attributionText && <p className="player-attribution">{source.rights.attributionText}</p>}
    </section>
  );
}
