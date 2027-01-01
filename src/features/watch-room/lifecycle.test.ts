import { describe, expect, it } from "vitest";
import type { Participant } from "../../integrations/free4talk/types";
import type { PlaybackState } from "./protocol";
import { getRosterLifecycleAction, shouldAdoptOwnerSession } from "./lifecycle";

const roster: Participant[] = [
  { id: "owner-1", role: "OWNER" },
  { id: "guest-1", role: "GUEST" },
];

describe("watch-room lifecycle", () => {
  it("does nothing before a room and participant roster are established", () => {
    expect(getRosterLifecycleAction({
      sessionActive: true, localParticipantId: "guest-1", localRole: "GUEST", participants: []
    })).toBe("NONE");
  });

  it("broadcasts recovery snapshots when the owner roster changes", () => {
    expect(getRosterLifecycleAction({
      sessionActive: true, localParticipantId: "owner-1", localRole: "OWNER", participants: roster
    })).toBe("BROADCAST_SNAPSHOT");
  });

  it("detects a guest leaving the host room", () => {
    expect(getRosterLifecycleAction({
      sessionActive: true, localParticipantId: "guest-1", localRole: "GUEST",
      participants: [{ id: "owner-1", role: "OWNER" }]
    })).toBe("LOCAL_LEFT");
  });

  it("detects owner departure for guests", () => {
    expect(getRosterLifecycleAction({
      sessionActive: true, localParticipantId: "guest-1", localRole: "GUEST",
      participants: [{ id: "guest-1", role: "GUEST" }]
    })).toBe("OWNER_LEFT");
  });

  it("does not terminate a guest room while its owner remains", () => {
    expect(getRosterLifecycleAction({
      sessionActive: true, localParticipantId: "guest-1", localRole: "GUEST", participants: roster
    })).toBe("NONE");
  });

  it("rejects delayed snapshots from older owner sessions", () => {
    const current: PlaybackState = { movieId: 1, status: "PAUSED", currentTime: 20, playbackRate: 1, updatedAt: 200 };
    const older: PlaybackState = { ...current, movieId: 2, updatedAt: 100 };
    const newer: PlaybackState = { ...current, movieId: 3, updatedAt: 300 };
    expect(shouldAdoptOwnerSession(current, older)).toBe(false);
    expect(shouldAdoptOwnerSession(current, newer)).toBe(true);
    expect(shouldAdoptOwnerSession(null, older)).toBe(true);
  });
});
