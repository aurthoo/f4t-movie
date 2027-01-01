import type { Participant } from "../../integrations/free4talk/types";

export type RosterLifecycleAction =
  | "NONE"
  | "LOCAL_LEFT"
  | "OWNER_MISSING"
  | "BROADCAST_SNAPSHOT";

export function getRosterLifecycleAction(input: {
  sessionActive: boolean;
  localParticipantId: string | null;
  localRole: "OWNER" | "GUEST" | null;
  participants: Participant[];
}): RosterLifecycleAction {
  if (!input.sessionActive || !input.localParticipantId || !input.localRole || input.participants.length === 0) {
    return "NONE";
  }
  const localPresent = input.participants.some((item) => item.id === input.localParticipantId);
  if (!localPresent) return "LOCAL_LEFT";
  if (input.localRole === "OWNER") return "BROADCAST_SNAPSHOT";
  return input.participants.some((item) => item.role === "OWNER") ? "NONE" : "OWNER_MISSING";
}

export function canRestoreFromOwnerSnapshot(input: {
  isGuest: boolean;
  isWaiting: boolean;
  currentSessionId: string | null;
  incomingSessionId: string;
  currentRevision: number;
  incomingRevision: number;
  senderIsOwner: boolean;
}): boolean {
  return input.isGuest
    && input.isWaiting
    && input.senderIsOwner
    && input.currentSessionId === input.incomingSessionId
    && input.incomingRevision >= input.currentRevision;
}

export function shouldAdoptOwnerSession(input: {
  currentSessionId: string | null;
  incomingSessionId: string;
  retiredSessionIds: ReadonlySet<string>;
}): boolean {
  return input.incomingSessionId !== input.currentSessionId
    && !input.retiredSessionIds.has(input.incomingSessionId);
}
