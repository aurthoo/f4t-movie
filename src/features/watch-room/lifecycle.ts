import type { Participant } from "../../integrations/free4talk/types";
import type { PlaybackState } from "./protocol";

export type RosterLifecycleAction = "NONE" | "LOCAL_LEFT" | "OWNER_LEFT" | "BROADCAST_SNAPSHOT";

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
  return input.participants.some((item) => item.role === "OWNER") ? "NONE" : "OWNER_LEFT";
}

export function shouldAdoptOwnerSession(
  current: PlaybackState | null,
  incoming: PlaybackState
): boolean {
  return current === null || incoming.updatedAt >= current.updatedAt;
}
