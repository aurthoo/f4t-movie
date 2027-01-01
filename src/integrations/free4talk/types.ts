export type DisplayMode = "NORMAL" | "MINIMIZED";

export interface Participant {
  /** Temporary, room-scoped Free4Talk participant identifier. */
  id: string;
  role: "OWNER" | "GUEST";
}

export interface Free4TalkState {
  connected: boolean;
  ready: boolean;
  participant: Participant | null;
  participants: Participant[];
  displayMode: DisplayMode;
}
