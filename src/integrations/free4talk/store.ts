import { create } from "zustand";
import type { DisplayMode, Free4TalkState, Participant } from "./types";

interface Free4TalkStore extends Free4TalkState {
  setParticipant: (participant: Participant) => void;
  setParticipants: (participants: Participant[]) => void;
  setDisplayMode: (mode: DisplayMode) => void;
  setReady: () => void;
}
export const useFree4TalkStore = create<Free4TalkStore>((set) => ({
  connected: false,
  ready: false,
  participant: null,
  participants: [],
  displayMode: "NORMAL",
  setParticipant: (participant) => set({ participant, connected: true }),
  setParticipants: (participants) => set({ participants }),
  setDisplayMode: (displayMode) => set({ displayMode }),
  setReady: () => set({ ready: true, connected: true })
}));
