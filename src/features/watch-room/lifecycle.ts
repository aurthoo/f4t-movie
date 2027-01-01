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
  // A roster omission can be transient during reconnect. Only an explicit,
  // owner-authored END message is authoritative proof that the party ended.
  return input.participants.some((item) => item.role === "OWNER") ? "NONE" : "OWNER_MISSING";
}

export function shouldAdoptOwnerSession(input: {
  currentSessionId: string | null;
  incomingSessionId: string;
  retiredSessionIds: ReadonlySet<string>;
}): boolean {
  return input.incomingSessionId !== input.currentSessionId
    && !input.retiredSessionIds.has(input.incomingSessionId);
}
