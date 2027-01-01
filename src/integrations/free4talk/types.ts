export type DisplayMode = "NORMAL" | "MINIMIZED";
export interface Participant {
  id: string;
  role: "OWNER" | "GUEST" | string;
}
export interface Free4TalkState {
  connected: boolean;
  ready: boolean;
  participant: Participant | null;
  participants: Participant[];
  displayMode: DisplayMode;
}
