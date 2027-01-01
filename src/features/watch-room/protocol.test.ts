import { describe, expect, it } from "vitest";
import { createEndMessage, createPlaybackRequest, createStateMessage, parseWatchRoomMessage } from "./protocol";
import { applyPlaybackRequest, evaluateWatchRoomMessage } from "./authority";
import type { Participant } from "../../integrations/free4talk/types";
import type { PlaybackState } from "./protocol";

const state: PlaybackState = {
  movieId: 550,
  sourceId: "public-domain-550",
  status: "PAUSED",
  currentTime: 0,
  playbackRate: 1,
  updatedAt: 1_735_689_600_000
};
const participants: Participant[] = [
  { id: "owner-temp-id", role: "OWNER" },
  { id: "guest-temp-id", role: "GUEST" }
];

describe("watch-room protocol", () => {
  it("parses versioned state snapshots with an exact source identifier", () => {
    const message = createStateMessage({ sessionId: "session-123", revision: 1, state });
    expect(parseWatchRoomMessage(message).success).toBe(true);
    expect(parseWatchRoomMessage({
      ...message,
      state: { ...state, sourceId: null }
    }).success).toBe(true);
  });

  it("rejects unknown versions, invalid movie IDs, source IDs, and malformed requests", () => {
    expect(parseWatchRoomMessage({
      namespace: "f4t-movie", version: 1, type: "STATE",
      sessionId: "session-123", revision: 1, state
    }).success).toBe(false);
    expect(parseWatchRoomMessage({
      namespace: "f4t-movie", version: 2, type: "STATE",
      sessionId: "session-123", revision: 1, state: { ...state, movieId: -1 }
    }).success).toBe(false);
    expect(parseWatchRoomMessage({
      namespace: "f4t-movie", version: 2, type: "STATE",
      sessionId: "session-123", revision: 1, state: { ...state, sourceId: "" }
    }).success).toBe(false);
    expect(parseWatchRoomMessage({
      namespace: "f4t-movie", version: 2, type: "REQUEST",
      sessionId: "session-123", requestId: "request-123", request: { action: "SEEK", currentTime: -3 }
    }).success).toBe(false);
  });

  it("accepts owner snapshots for guests and rejects stale revisions", () => {
    const message = createStateMessage({ sessionId: "session-123", revision: 3, state });
    const result = evaluateWatchRoomMessage({
      message, senderId: "owner-temp-id",
      local: { participantId: "guest-temp-id", role: "GUEST" },
      sessionId: "session-123", currentRevision: 2, participants
    });
    expect(result).toMatchObject({ accepted: true, kind: "STATE", revision: 3, state: { sourceId: "public-domain-550" } });

    const stale = evaluateWatchRoomMessage({
      message, senderId: "owner-temp-id",
      local: { participantId: "guest-temp-id", role: "GUEST" },
      sessionId: "session-123", currentRevision: 3, participants
    });
    expect(stale).toMatchObject({ accepted: false, reason: "STALE_STATE" });
  });

  it("rejects guest playback requests and guest-authored state", () => {
    const request = createPlaybackRequest({
      sessionId: "session-123", requestId: "request-123", request: { action: "PLAY" }
    });
    expect(evaluateWatchRoomMessage({
      message: request, senderId: "guest-temp-id",
      local: { participantId: "owner-temp-id", role: "OWNER" },
      sessionId: "session-123", currentRevision: 0, participants
    })).toMatchObject({ accepted: false, reason: "NOT_AUTHORIZED" });

    const forgedState = createStateMessage({ sessionId: "session-123", revision: 99, state });
    expect(evaluateWatchRoomMessage({
      message: forgedState, senderId: "guest-temp-id",
      local: { participantId: "owner-temp-id", role: "OWNER" },
      sessionId: "session-123", currentRevision: 0, participants
    })).toMatchObject({ accepted: false, reason: "NOT_AUTHORIZED" });
  });

  it("rejects senders outside the current participant roster and wrong sessions", () => {
    const message = createPlaybackRequest({
      sessionId: "session-123", requestId: "request-123", request: { action: "PAUSE" }
    });
    expect(evaluateWatchRoomMessage({
      message, senderId: "unknown-id",
      local: { participantId: "owner-temp-id", role: "OWNER" },
      sessionId: "session-123", currentRevision: 0, participants
    })).toMatchObject({ accepted: false, reason: "NOT_IN_ROOM" });
    expect(evaluateWatchRoomMessage({
      message, senderId: "guest-temp-id",
      local: { participantId: "owner-temp-id", role: "OWNER" },
      sessionId: "another-session", currentRevision: 0, participants
    })).toMatchObject({ accepted: false, reason: "WRONG_SESSION" });
  });

  it("accepts explicit room termination only from the owner", () => {
    const message = createEndMessage({ sessionId: "session-123", reason: "OWNER_ENDED", endedAt: 20 });
    expect(evaluateWatchRoomMessage({
      message, senderId: "owner-temp-id",
      local: { participantId: "guest-temp-id", role: "GUEST" },
      sessionId: "session-123", currentRevision: 0, participants
    })).toMatchObject({ accepted: true, kind: "END", reason: "OWNER_ENDED" });
    expect(evaluateWatchRoomMessage({
      message, senderId: "guest-temp-id",
      local: { participantId: "owner-temp-id", role: "OWNER" },
      sessionId: "session-123", currentRevision: 0, participants
    })).toMatchObject({ accepted: false, reason: "NOT_AUTHORIZED" });
  });

  it("clears the selected source when the host switches movies", () => {
    expect(applyPlaybackRequest(state, { action: "CHANGE_MOVIE", movieId: 680 }, 12)).toMatchObject({
      movieId: 680, sourceId: null, status: "PAUSED", currentTime: 0, updatedAt: 12
    });
  });

  it("applies validated playback transitions deterministically for the host", () => {
    expect(applyPlaybackRequest(state, { action: "PLAY" }, 10)).toMatchObject({
      status: "PLAYING", updatedAt: 10
    });
    expect(applyPlaybackRequest(state, { action: "SEEK", currentTime: 42 }, 11)).toMatchObject({
      currentTime: 42, updatedAt: 11
    });
  });
});
