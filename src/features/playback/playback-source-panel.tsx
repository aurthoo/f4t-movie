import { useEffect, useMemo, useState } from "react";
import { AlertCircle, PlayCircle, ShieldCheck } from "lucide-react";
import { getAuthorizedMediaHosts, getPlaybackSourcesForMovie, resolvePlaybackSourceById, type PlaybackCatalogEntry } from "../../integrations/playback";
import type { DisplayMode } from "../../integrations/free4talk/types";
import { useFree4TalkStore } from "../../integrations/free4talk/store";
import { useWatchRoomStore } from "../watch-room/store";
import { selectPlaybackSource } from "../watch-room/controller";
import { MoviePlayer } from "./movie-player";

interface PlaybackSourcePanelProps {
  movieId: number;
  title: string;
  displayMode: DisplayMode;
  readOnly?: boolean;
}

export function PlaybackSourcePanel({ movieId, title, displayMode, readOnly = false }: PlaybackSourcePanelProps) {
  const sourcesResult = useMemo(
    () => getPlaybackSourcesForMovie(movieId, getAuthorizedMediaHosts()),
    [movieId],
  );
  const sources = sourcesResult.status === "available" ? sourcesResult.sources : [];
  const participant = useFree4TalkStore((state) => state.participant);
  const room = useWatchRoomStore();
  const isOwner = participant?.role === "OWNER";
  const isSharedMovie = Boolean(room.sessionId && room.playback?.movieId === movieId);
  const usesSharedSource = readOnly || (isOwner && isSharedMovie);
  const sharedSourceId = isSharedMovie ? room.playback?.sourceId ?? null : null;
  const [localSourceId, setLocalSourceId] = useState<string | null>(sources[0]?.id ?? null);

  useEffect(() => {
    setLocalSourceId(sources[0]?.id ?? null);
  }, [movieId, sourcesResult.status]);

  const selectedSource = usesSharedSource
    ? resolvePlaybackSourceById(sources, sharedSourceId)
    : resolvePlaybackSourceById(sources, localSourceId) ?? sources[0] ?? null;

  const chooseSource = (sourceId: string) => {
    setLocalSourceId(sourceId);
    if (isOwner && isSharedMovie) selectPlaybackSource(sourceId);
  };

  const unavailableMessage = usesSharedSource
    ? sharedSourceId === null
      ? "Waiting for the host to select an authorized playback source."
      : "The host-selected source is unavailable in this client or region. This player will not switch to a different source."
    : "We can show movie information, but this title does not currently have a verified source available in your region.";

  const canChooseSource = !readOnly && (!isSharedMovie || isOwner);
  const showSourceChoices = canChooseSource && sources.length > 0
    && (sources.length > 1 || (isSharedMovie && sharedSourceId === null));

  return (
    <section className="playback-source-panel" aria-labelledby="playback-source-heading">
      <div className="playback-panel-heading">
        <div>
          <span className="section-kicker">WATCH OPTIONS</span>
          <h3 id="playback-source-heading">Authorized playback</h3>
        </div>
        <span className="rights-verified-label"><ShieldCheck size={14} /> Rights checked</span>
      </div>

      {showSourceChoices && (
        <div className="playback-source-list" role="group" aria-label="Choose a playback source">
          {sources.map((source: PlaybackCatalogEntry) => (
            <button
              type="button"
              key={source.id}
              className={source.id === selectedSource?.id ? "playback-source-option selected" : "playback-source-option"}
              aria-pressed={source.id === selectedSource?.id}
              onClick={() => chooseSource(source.id)}
            >
              {source.label}
            </button>
          ))}
        </div>
      )}

      {!selectedSource ? (
        <div className="playback-unavailable" role="status">
          <div className="playback-unavailable-icon"><PlayCircle size={22} /></div>
          <strong>{usesSharedSource && sharedSourceId ? "Host-selected source unavailable" : "No authorized playback source selected"}</strong>
          <p>{unavailableMessage}</p>
        </div>
      ) : (
        <MoviePlayer source={selectedSource} displayMode={displayMode} title={title} />
      )}
      <p className="playback-safety-note"><AlertCircle size={13} /> Only title-level reviewed sources are shown. Availability may vary by territory.</p>
    </section>
  );
}
