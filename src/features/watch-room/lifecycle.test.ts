import { describe, expect, it } from "vitest";
import type { Participant } from "../../integrations/free4talk/types";
import { canRestoreFromOwnerSnapshot, getRosterLifecycleAction, shouldAdoptOwnerSession } from "./lifecycle";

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

  it("keeps the guest session recoverable when the owner is temporarily missing", () => {
    expect(getRosterLifecycleAction({
      sessionActive: true, localParticipantId: "guest-1", localRole: "GUEST",
      participants: [{ id: "guest-1", role: "GUEST" }]
    })).toBe("OWNER_MISSING");
  });

  it("does not mark a guest as disconnected while the owner remains", () => {
    expect(getRosterLifecycleAction({
      sessionActive: true, localParticipantId: "guest-1", localRole: "GUEST", participants: roster
    })).toBe("NONE");
  });

  it("restores a waiting guest from an equal-revision owner snapshot", () => {
    expect(canRestoreFromOwnerSnapshot({
      isGuest: true, isWaiting: true, currentSessionId: "session-1",
      incomingSessionId: "session-1", currentRevision: 8, incomingRevision: 8, senderIsOwner: true
    })).toBe(true);
  });

  it("rejects stale, cross-session, or non-owner reconnect snapshots", () => {
    const base = {
      isGuest: true, isWaiting: true, currentSessionId: "session-1",
      incomingSessionId: "session-1", currentRevision: 8, incomingRevision: 7, senderIsOwner: true
    };
    expect(canRestoreFromOwnerSnapshot(base)).toBe(false);
    expect(canRestoreFromOwnerSnapshot({ ...base, incomingSessionId: "other-session", incomingRevision: 9 })).toBe(false);
    expect(canRestoreFromOwnerSnapshot({ ...base, incomingRevision: 9, senderIsOwner: false })).toBe(false);
    expect(canRestoreFromOwnerSnapshot({ ...base, incomingRevision: 9, isWaiting: false })).toBe(false);
  });

  it("adopts a new owner session but never re-adopts a retired session", () => {
    const retired = new Set(["old-session"]);
    expect(shouldAdoptOwnerSession({
      currentSessionId: "active-session", incomingSessionId: "new-session", retiredSessionIds: retired
    })).toBe(true);
    expect(shouldAdoptOwnerSession({
      currentSessionId: "new-session", incomingSessionId: "old-session", retiredSessionIds: retired
    })).toBe(false);
    expect(shouldAdoptOwnerSession({
      currentSessionId: "active-session", incomingSessionId: "active-session", retiredSessionIds: retired
    })).toBe(false);
  });
});
