import { describe, expect, it } from "vitest";
import { getWatchRoomReadiness, getWatchRoomReadinessMessage } from "./readiness";
import type { Participant } from "../../integrations/free4talk/protocol";

const owner: Participant = { id: "host-1", role: "OWNER" };

describe("getWatchRoomReadiness", () => {
  it("requires an embedded participant identity", () => {
    expect(getWatchRoomReadiness({ ready: true, participant: null, participants: [] }))
      .toBe("NOT_EMBEDDED");
  });

  it("waits for the Free4Talk initialization signal", () => {
    expect(getWatchRoomReadiness({ ready: false, participant: owner, participants: [owner] }))
      .toBe("INITIALIZING");
  });

  it("waits until the local participant appears in the current roster", () => {
    expect(getWatchRoomReadiness({ ready: true, participant: owner, participants: [] }))
      .toBe("WAITING_FOR_ROSTER");
  });

  it("requires the matching participant role as well as the id", () => {
    expect(getWatchRoomReadiness({
      ready: true,
      participant: owner,
      participants: [{ id: owner.id, role: "GUEST" }]
    })).toBe("WAITING_FOR_ROSTER");
  });

  it("becomes ready when the local participant is present", () => {
    expect(getWatchRoomReadiness({ ready: true, participant: owner, participants: [owner] }))
      .toBe("READY");
  });

  it("provides actionable guidance for incomplete states", () => {
    expect(getWatchRoomReadinessMessage("WAITING_FOR_ROSTER")).toContain("close and reopen");
    expect(getWatchRoomReadinessMessage("READY")).toBeNull();
  });
});
