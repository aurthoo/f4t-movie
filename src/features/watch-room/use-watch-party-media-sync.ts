import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { useFree4TalkStore } from "../../integrations/free4talk/store";
import type { DisplayMode } from "../../integrations/free4talk/types";
import { publishPlaybackFromMedia } from "./controller";
import { useWatchRoomStore } from "./store";

const DRIFT_CORRECTION_SECONDS = 1.25;
const PROGRESS_BROADCAST_INTERVAL_MS = 2_500;

export function useWatchPartyMediaSync(
  videoRef: RefObject<HTMLVideoElement>,
  movieId: number,
  displayMode: DisplayMode,
) {
  const participant = useFree4TalkStore((state) => state.participant);
  const playback = useWatchRoomStore((state) => state.playback);
  const sessionId = useWatchRoomStore((state) => state.sessionId);
  const lastProgressBroadcast = useRef(0);
  const [needsUserGesture, setNeedsUserGesture] = useState(false);
  const isOwner = participant?.role === "OWNER";
  const isMatchingRoom = Boolean(sessionId && playback && playback.movieId === movieId);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (displayMode === "MINIMIZED") {
      // Free4Talk requires all app audio to stop while the app is minimized.
      video.muted = true;
      video.pause();
      return;
    }

    if (!isMatchingRoom || !playback) return;

    video.playbackRate = playback.playbackRate;
    const drift = Math.abs(video.currentTime - playback.currentTime);
    if (drift > DRIFT_CORRECTION_SECONDS) {
      try {
        video.currentTime = playback.currentTime;
      } catch {
        // Some media providers do not expose a seekable range immediately.
      }
    }

    if (playback.status === "PAUSED") {
      video.pause();
      setNeedsUserGesture(false);
      return;
    }

    if (video.paused) {
      void video.play().then(
        () => setNeedsUserGesture(false),
        () => setNeedsUserGesture(true),
      );
    }
  }, [
    displayMode,
    isMatchingRoom,
    playback?.currentTime,
    playback?.playbackRate,
    playback?.status,
    playback?.updatedAt,
    playback,
    videoRef,
  ]);

  const onPlay = useCallback(() => {
    setNeedsUserGesture(false);
    const video = videoRef.current;
    if (!video || displayMode === "MINIMIZED" || !isOwner || !isMatchingRoom) return;
    publishPlaybackFromMedia(movieId, "PLAYING", video.currentTime, video.playbackRate);
  }, [displayMode, isMatchingRoom, isOwner, movieId, videoRef]);

  const onPause = useCallback(() => {
    const video = videoRef.current;
    if (!video || displayMode === "MINIMIZED" || !isOwner || !isMatchingRoom) return;
    publishPlaybackFromMedia(movieId, "PAUSED", video.currentTime, video.playbackRate);
  }, [displayMode, isMatchingRoom, isOwner, movieId, videoRef]);

  const onSeeked = useCallback(() => {
    const video = videoRef.current;
    if (!video || displayMode === "MINIMIZED" || !isOwner || !isMatchingRoom) return;
    publishPlaybackFromMedia(movieId, video.paused ? "PAUSED" : "PLAYING", video.currentTime, video.playbackRate);
  }, [displayMode, isMatchingRoom, isOwner, movieId, videoRef]);

  const onTimeUpdate = useCallback(() => {
    const video = videoRef.current;
    if (!video || displayMode === "MINIMIZED" || !isOwner || !isMatchingRoom || video.paused) return;
    const now = Date.now();
    if (now - lastProgressBroadcast.current < PROGRESS_BROADCAST_INTERVAL_MS) return;
    lastProgressBroadcast.current = now;
    publishPlaybackFromMedia(movieId, "PLAYING", video.currentTime, video.playbackRate);
  }, [displayMode, isMatchingRoom, isOwner, movieId, videoRef]);

  const resumePlayback = useCallback(async () => {
    const video = videoRef.current;
    if (!video || displayMode === "MINIMIZED") return;
    try {
      await video.play();
      setNeedsUserGesture(false);
    } catch {
      setNeedsUserGesture(true);
    }
  }, [displayMode, videoRef]);

  return { onPlay, onPause, onSeeked, onTimeUpdate, needsUserGesture, resumePlayback, isMatchingRoom };
}
