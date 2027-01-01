import { z } from "zod";
import { useFree4TalkStore } from "./store";

const PARENT_ORIGIN = "https://www.free4talk.com";
const participantSchema = z.object({
  id: z.string().min(1),
  role: z.string()
});
const participantListSchema = z.array(participantSchema);

let initialized = false;

export async function initializeFree4Talk(): Promise<void> {
  if (initialized || typeof window === "undefined") return;
  initialized = true;

  // Local preview mode: do not pretend to be connected to Free4Talk.
  if (window.parent === window) return;

  const onMessage = (event: MessageEvent<unknown>) => {
    if (event.source !== window.parent || event.origin !== PARENT_ORIGIN) return;
    if (!event.data || typeof event.data !== "object") return;

    const message = event.data as { cmd?: string; data?: unknown };
    const store = useFree4TalkStore.getState();

    switch (message.cmd) {
      case "ME": {
        const parsed = participantSchema.safeParse(message.data);
        if (parsed.success) store.setParticipant(parsed.data);
        break;
      }
      case "PARTICIPANT_LIST": {
        const parsed = participantListSchema.safeParse(message.data);
        if (parsed.success) store.setParticipants(parsed.data);
        break;
      }
      case "DISPLAY_MODE":
        if (message.data === "NORMAL" || message.data === "MINIMIZED") {
          store.setDisplayMode(message.data);
        }
        break;
      case "READY":
        store.setReady();
        break;
      case "MESSAGE":
        // Feature-level message routing will be implemented in the watch-room phase.
        break;
    }
  };

  window.addEventListener("message", onMessage);
  window.parent.postMessage({ cmd: "READY" }, PARENT_ORIGIN);
}

export function sendFree4TalkMessage(
  participantId: string,
  data: unknown,
  protocol: "TCP" | "UDP" = "TCP"
): void {
  if (!participantId) return;
  window.parent.postMessage(
    { cmd: "MESSAGE", protocol, to: participantId, data },
    PARENT_ORIGIN
  );
}
