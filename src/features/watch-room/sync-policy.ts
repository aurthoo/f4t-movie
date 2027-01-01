import type { DisplayMode } from "../../integrations/free4talk/types";
import type { PlaybackState } from "./protocol";

export type MediaSyncPlan =
  | { action: "MUTE_AND_PAUSE" }
  | { action: "NONE" }
  | { action: "PAUSE"; seekTo?: number; playbackRate: number }
  | { action: "PLAY"; seekTo?: number; playbackRate: number };

export function getMediaSyncPlan(input: {
  displayMode: DisplayMode;
  playback: PlaybackState | null;
  movieId: number;
  currentTime: number;
  paused: boolean;
}): MediaSyncPlan {
  if (input.displayMode === "MINIMIZED") return { action: "MUTE_AND_PAUSE" };
  const state = input.playback;
  if (!state || state.movieId !== input.movieId) return { action: "NONE" };

  const drift = Math.abs(input.currentTime - state.currentTime);
  const seekTo = drift > 1.25 ? state.currentTime : undefined;
  return {
    action: state.status === "PLAYING" ? "PLAY" : "PAUSE",
    ...(seekTo === undefined ? {} : { seekTo }),
    playbackRate: state.playbackRate,
  };
}
