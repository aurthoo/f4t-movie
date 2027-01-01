import type { Participant } from "../../integrations/free4talk/types";
import type { PlaybackRequest, PlaybackState, WatchRoomMessage } from "./protocol";

export interface WatchRoomIdentity {
  participantId: string;
  role: "OWNER" | "GUEST";
}

export type MessageDecision =
  | { accepted: true; kind: "STATE"; revision: number; state: PlaybackState }
  | { accepted: true; kind: "REQUEST"; requestId: string; request: PlaybackRequest }
  | { accepted: true; kind: "END"; reason: "OWNER_ENDED" | "OWNER_LEFT" }
  | { accepted: false; reason: "NOT_IN_ROOM" | "NOT_AUTHORIZED" | "STALE_STATE" | "WRONG_SESSION" };

export function evaluateWatchRoomMessage(input: {
  message: WatchRoomMessage;
  senderId: string;
  local: WatchRoomIdentity;
  sessionId: string;
  currentRevision: number;
  participants: Participant[];
}): MessageDecision {
  const { message, senderId, local, sessionId, currentRevision, participants } = input;
  if (message.sessionId !== sessionId) return { accepted: false, reason: "WRONG_SESSION" };

  const localParticipant = participants.find((participant) => participant.id === local.participantId);
  if (!localParticipant) return { accepted: false, reason: "NOT_IN_ROOM" };
  if (localParticipant.role !== local.role) return { accepted: false, reason: "NOT_AUTHORIZED" };

  const sender = participants.find((participant) => participant.id === senderId);
  if (!sender) return { accepted: false, reason: "NOT_IN_ROOM" };

  if (message.type === "END") {
    if (sender.role !== "OWNER" || local.role !== "GUEST") {
      return { accepted: false, reason: "NOT_AUTHORIZED" };
    }
    return { accepted: true, kind: "END", reason: message.reason };
  }

  if (message.type === "STATE") {
    if (sender.role !== "OWNER" || local.role !== "GUEST") {
      return { accepted: false, reason: "NOT_AUTHORIZED" };
    }
    if (message.revision <= currentRevision) return { accepted: false, reason: "STALE_STATE" };
    return { accepted: true, kind: "STATE", revision: message.revision, state: message.state };
  }

  if (local.role !== "OWNER" || sender.role !== "GUEST") {
    return { accepted: false, reason: "NOT_AUTHORIZED" };
  }
  return {
    accepted: true,
    kind: "REQUEST",
    requestId: message.requestId,
    request: message.request
  };
}

/** Apply a guest request only on the owner; the owner then broadcasts a new STATE. */
export function applyPlaybackRequest(
  current: PlaybackState,
  request: PlaybackRequest,
  now = Date.now()
): PlaybackState {
  switch (request.action) {
    case "PLAY":
      return { ...current, status: "PLAYING", updatedAt: now };
    case "PAUSE":
      return { ...current, status: "PAUSED", updatedAt: now };
    case "SEEK":
      return { ...current, currentTime: request.currentTime, updatedAt: now };
    case "CHANGE_MOVIE":
      return {
        ...current,
        movieId: request.movieId,
        status: "PAUSED",
        currentTime: 0,
        updatedAt: now
      };
  }
}
