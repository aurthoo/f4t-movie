import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useFree4TalkStore } from "./store";
import {
  disposeFree4Talk,
  processFree4TalkEvent,
  sendFree4TalkMessage,
  subscribeToRoomMessages
} from "./index";

const ORIGIN = "https://www.free4talk.com";

function hostEvent(data: unknown, options: { origin?: string; source?: MessageEventSource | null } = {}) {
  return new MessageEvent("message", {
    data,
    origin: options.origin ?? ORIGIN,
    source: options.source === undefined ? window : options.source
  });
}

describe("Free4Talk bridge", () => {
  beforeEach(() => {
    useFree4TalkStore.setState({
      connected: false,
      ready: false,
      participant: null,
      participants: [],
      displayMode: "NORMAL"
    });
  });

  afterEach(() => {
    disposeFree4Talk();
    vi.restoreAllMocks();
  });

  it("rejects messages from an unexpected origin", () => {
    const accepted = processFree4TalkEvent(
      hostEvent({ cmd: "READY" }, { origin: "https://evil.example" }),
      window
    );

    expect(accepted).toBe(false);
    expect(useFree4TalkStore.getState().ready).toBe(false);
  });

  it("rejects messages not sent by the parent window", () => {
    const accepted = processFree4TalkEvent(
      hostEvent({ cmd: "READY" }, { source: null }),
      window
    );

    expect(accepted).toBe(false);
    expect(useFree4TalkStore.getState().ready).toBe(false);
  });

  it("updates participant, roster, and display mode from valid host messages", () => {
    expect(processFree4TalkEvent(hostEvent({
      cmd: "ME",
      data: { id: "temporary-room-id", role: "OWNER" }
    }), window)).toBe(true);

    processFree4TalkEvent(hostEvent({
      cmd: "PARTICIPANT_LIST",
      data: [{ id: "temporary-room-id", role: "OWNER" }, { id: "guest-id", role: "GUEST" }]
    }), window);
    processFree4TalkEvent(hostEvent({ cmd: "DISPLAY_MODE", data: "MINIMIZED" }), window);
    processFree4TalkEvent(hostEvent({ cmd: "READY" }), window);

    const state = useFree4TalkStore.getState();
    expect(state.participant?.role).toBe("OWNER");
    expect(state.participants).toHaveLength(2);
    expect(state.displayMode).toBe("MINIMIZED");
    expect(state.ready).toBe(true);
    expect(state.connected).toBe(true);
  });

  it("routes host MESSAGE events using the host-provided sender field", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeToRoomMessages(listener);

    const accepted = processFree4TalkEvent(hostEvent({
      cmd: "MESSAGE",
      from: "guest-id",
      protocol: "TCP",
      data: { type: "WATCH_SYNC", revision: 2 }
    }), window);

    expect(accepted).toBe(true);
    expect(listener).toHaveBeenCalledWith({
      cmd: "MESSAGE",
      from: "guest-id",
      protocol: "TCP",
      data: { type: "WATCH_SYNC", revision: 2 }
    });
    unsubscribe();
  });

  it("rejects malformed sender metadata", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeToRoomMessages(listener);

    const accepted = processFree4TalkEvent(hostEvent({
      cmd: "MESSAGE",
      from: "",
      data: { type: "WATCH_SYNC" }
    }), window);

    expect(accepted).toBe(false);
    expect(listener).not.toHaveBeenCalled();
    unsubscribe();
  });

  it("does not send room messages from a standalone preview", () => {
    expect(sendFree4TalkMessage("guest-id", { type: "PING" })).toBe(false);
  });
});
