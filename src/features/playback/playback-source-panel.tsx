import { useEffect, useMemo, useState } from "react";
import { AlertCircle, PlayCircle, ShieldCheck } from "lucide-react";
import { getAuthorizedMediaHosts, getPlaybackSourcesForMovie, type PlaybackCatalogEntry } from "../../integrations/playback";
import type { DisplayMode } from "../../integrations/free4talk/types";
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
  const [selectedSourceId, setSelectedSourceId] = useState<string | null>(sources[0]?.id ?? null);

  useEffect(() => {
    setSelectedSourceId(sources[0]?.id ?? null);
  }, [movieId, sourcesResult.status]);

  const selectedSource = sources.find((source) => source.id === selectedSourceId) ?? sources[0];

  return (
    <section className="playback-source-panel" aria-labelledby="playback-source-heading">
      <div className="playback-panel-heading">
        <div>
          <span className="section-kicker">WATCH OPTIONS</span>
          <h3 id="playback-source-heading">Authorized playback</h3>
        </div>
        <span className="rights-verified-label"><ShieldCheck size={14} /> Rights checked</span>
      </div>

      {!selectedSource ? (
        <div className="playback-unavailable" role="status">
          <div className="playback-unavailable-icon"><PlayCircle size={22} /></div>
          <strong>No authorized playback source yet</strong>
          <p>We can show movie information, but this title does not currently have a verified source available in your region.</p>
        </div>
      ) : (
        <>
          {sources.length > 1 && !readOnly && (
            <div className="playback-source-list" role="group" aria-label="Choose a playback source">
              {sources.map((source: PlaybackCatalogEntry) => (
                <button
                  type="button"
                  key={source.id}
                  className={source.id === selectedSource.id ? "playback-source-option selected" : "playback-source-option"}
                  aria-pressed={source.id === selectedSource.id}
                  onClick={() => setSelectedSourceId(source.id)}
                >
                  {source.label}
                </button>
              ))}
            </div>
          )}
          <MoviePlayer source={selectedSource} displayMode={displayMode} title={title} />
        </>
      )}
      <p className="playback-safety-note"><AlertCircle size={13} /> Only title-level reviewed sources are shown. Availability may vary by territory.</p>
    </section>
  );
}
