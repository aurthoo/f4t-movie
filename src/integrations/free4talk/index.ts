import { z } from "zod";
import { useFree4TalkStore } from "./store";
import {
  free4TalkMessageSchema,
  free4TalkParentMessageSchema,
  participantListSchema,
  participantSchema,
  type Free4TalkMessage
} from "./protocol";

export const FREE4TALK_PARENT_ORIGIN = "https://www.free4talk.com";

type RoomMessageListener = (message: Free4TalkMessage) => void;
const roomMessageListeners = new Set<RoomMessageListener>();
let initialized = false;
let activeWindow: Window | null = null;

export function processFree4TalkEvent(
  event: MessageEvent<unknown>,
  parent: Window
): boolean {
  if (event.source !== parent || event.origin !== FREE4TALK_PARENT_ORIGIN) return false;

  const parsed = free4TalkParentMessageSchema.safeParse(event.data);
  if (!parsed.success) return false;

  const message = parsed.data;
  const store = useFree4TalkStore.getState();

  switch (message.cmd) {
    case "ME": {
      const participant = participantSchema.safeParse(message.data);
      if (participant.success) store.setParticipant(participant.data);
      break;
    }
    case "PARTICIPANT_LIST": {
      const participants = participantListSchema.safeParse(message.data);
      if (participants.success) store.setParticipants(participants.data);
      break;
    }
    case "DISPLAY_MODE":
      store.setDisplayMode(message.data);
      break;
    case "READY":
      store.setReady();
      break;
    case "MESSAGE": {
      const roomMessage = free4TalkMessageSchema.safeParse(message);
      if (!roomMessage.success) return false;
      for (const listener of roomMessageListeners) listener(roomMessage.data);
      break;
    }
  }

  return true;
}

export function subscribeToRoomMessages(listener: RoomMessageListener): () => void {
  roomMessageListeners.add(listener);
  return () => roomMessageListeners.delete(listener);
}

const activeMessageHandler = (event: MessageEvent<unknown>) => {
  if (typeof window !== "undefined") {
    processFree4TalkEvent(event, window.parent);
  }
};

export function initializeFree4Talk(): void {
  if (initialized || typeof window === "undefined" || window.parent === window) return;

  window.addEventListener("message", activeMessageHandler);
  activeWindow = window;
  initialized = true;

  // Register the listener before announcing readiness to the host.
  window.parent.postMessage({ cmd: "READY" }, FREE4TALK_PARENT_ORIGIN);
}

export function disposeFree4Talk(): void {
  if (activeWindow) activeWindow.removeEventListener("message", activeMessageHandler);
  activeWindow = null;
  initialized = false;
}

export function sendFree4TalkMessage(
  participantId: string | string[],
  data: unknown,
  protocol: "TCP" | "UDP" = "TCP"
): boolean {
  if (typeof window === "undefined" || window.parent === window) return false;

  const recipients = Array.isArray(participantId) ? participantId : [participantId];
  if (recipients.length === 0 || recipients.some((id) => !z.string().min(1).safeParse(id).success)) {
    return false;
  }

  window.parent.postMessage(
    { cmd: "MESSAGE", protocol, to: recipients.join("|"), data },
    FREE4TALK_PARENT_ORIGIN
  );
  return true;
}

export type { Participant };
