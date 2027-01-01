import type { Participant } from "../../integrations/free4talk/protocol";

export type WatchRoomReadiness =
  | "NOT_EMBEDDED"
  | "INITIALIZING"
  | "WAITING_FOR_ROSTER"
  | "READY";

export function getWatchRoomReadiness(input: {
  ready: boolean;
  participant: Participant | null;
  participants: Participant[];
}): WatchRoomReadiness {
  if (!input.participant) return "NOT_EMBEDDED";
  if (!input.ready) return "INITIALIZING";
  if (!input.participants.some((item) =>
    item.id === input.participant?.id && item.role === input.participant.role
  )) return "WAITING_FOR_ROSTER";
  return "READY";
}

export function getWatchRoomReadinessMessage(readiness: WatchRoomReadiness): string | null {
  switch (readiness) {
    case "NOT_EMBEDDED":
      return "Open this app inside a Free4Talk room to start a watch party.";
    case "INITIALIZING":
      return "Connecting to Free4Talk. Wait for the room setup to finish.";
    case "WAITING_FOR_ROSTER":
      return "Free4Talk has not included your account in the app participant list yet. Keep the app open; if this persists, close and reopen the app in the room.";
    case "READY":
      return null;
  }
}
