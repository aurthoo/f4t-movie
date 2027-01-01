import { create } from "zustand";
import type { PlaybackState } from "./protocol";

export interface WatchRoomState {
  sessionId: string | null;
  revision: number;
  playback: PlaybackState | null;
  status: "IDLE" | "WAITING" | "ACTIVE";
  lastError: string | null;
  setWaiting: (sessionId: string, playback: PlaybackState) => void;
  applySnapshot: (sessionId: string, revision: number, playback: PlaybackState) => void;
  setError: (message: string | null) => void;
  reset: () => void;
}

export const useWatchRoomStore = create<WatchRoomState>((set) => ({
  sessionId: null,
  revision: 0,
  playback: null,
  status: "IDLE",
  lastError: null,
  setWaiting: (sessionId, playback) => set({ sessionId, playback, revision: 0, status: "ACTIVE", lastError: null }),
  applySnapshot: (sessionId, revision, playback) => set({ sessionId, revision, playback, status: "ACTIVE", lastError: null }),
  setError: (lastError) => set({ lastError }),
  reset: () => set({ sessionId: null, revision: 0, playback: null, status: "IDLE", lastError: null })
}));
