import { subscribeToRoomMessages, sendFree4TalkMessage } from "../../integrations/free4talk";
import { useFree4TalkStore } from "../../integrations/free4talk/store";
import { createPlaybackRequest, createStateMessage, parseWatchRoomMessage, type PlaybackRequest, type PlaybackState } from "./protocol";
import { applyPlaybackRequest, evaluateWatchRoomMessage } from "./authority";
import { useWatchRoomStore } from "./store";

let unsubscribeMessages: (() => void) | null = null;
let unsubscribeHost: (() => void) | null = null;
const handledRequests = new Set<string>();

function createEphemeralId(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (value) => value.toString(16).padStart(2, "0")).join("");
}

function recipients(): string[] {
  const { participant, participants } = useFree4TalkStore.getState();
  if (!participant) return [];
  return participants.filter((item) => item.id !== participant.id).map((item) => item.id);
}

function broadcastSnapshot(): boolean {
  const room = useWatchRoomStore.getState();
  if (!room.sessionId || !room.playback) return false;
  const targets = recipients();
  if (!targets.length) return false;
  return sendFree4TalkMessage(targets, createStateMessage({
    sessionId: room.sessionId,
    revision: room.revision,
    state: room.playback
  }));
}

function publishOwnerState(playback: PlaybackState): void {
  const room = useWatchRoomStore.getState();
  if (!room.sessionId) return;
  room.applySnapshot(room.sessionId, room.revision + 1, playback);
  broadcastSnapshot();
}

export function startWatchParty(movieId: number): boolean {
  const host = useFree4TalkStore.getState();
  if (!host.connected || !host.participant || host.participant.role !== "OWNER") {
    useWatchRoomStore.getState().setError("Only the Free4Talk room owner can start a watch party.");
    return false;
  }
  if (!host.participants.some((item) => item.id === host.participant?.id)) {
    useWatchRoomStore.getState().setError("Waiting for the current participant list from Free4Talk.");
    return false;
  }
  const sessionId = createEphemeralId();
  const playback: PlaybackState = {
    movieId,
    status: "PAUSED",
    currentTime: 0,
    playbackRate: 1,
    updatedAt: Date.now()
  };
  useWatchRoomStore.getState().setWaiting(sessionId, playback);
  broadcastSnapshot();
  return true;
}

export function requestPlaybackChange(request: PlaybackRequest): boolean {
  const host = useFree4TalkStore.getState();
  const room = useWatchRoomStore.getState();
  if (!room.sessionId || !host.participant) return false;
  if (host.participant.role === "OWNER") {
    if (!room.playback) return false;
    publishOwnerState(applyPlaybackRequest(room.playback, request));
    return true;
  }
  const targets = recipients();
  if (!targets.length) return false;
  return sendFree4TalkMessage(targets, createPlaybackRequest({
    sessionId: room.sessionId,
    requestId: createEphemeralId(),
    request
  }));
}

/** Publish a media-element event as the next owner-authoritative room snapshot. */
export function publishPlaybackFromMedia(
  movieId: number,
  status: PlaybackState["status"],
  currentTime: number,
  playbackRate: number
): boolean {
  const host = useFree4TalkStore.getState();
  const room = useWatchRoomStore.getState();
  if (host.participant?.role !== "OWNER" || !room.sessionId || !room.playback || room.playback.movieId !== movieId) {
    return false;
  }
  if (!Number.isFinite(currentTime) || currentTime < 0 || !Number.isFinite(playbackRate) || playbackRate <= 0) {
    return false;
  }
  publishOwnerState({
    ...room.playback,
    status,
    currentTime,
    playbackRate,
    updatedAt: Date.now()
  });
  return true;
}

export function initializeWatchRoomController(): void {
  if (unsubscribeMessages) return;
  unsubscribeMessages = subscribeToRoomMessages((envelope) => {
    const parsed = parseWatchRoomMessage(envelope.data);
    if (!parsed.success) return;
    const host = useFree4TalkStore.getState();
    const local = host.participant;
    if (!local) return;
    const room = useWatchRoomStore.getState();
    const message = parsed.data;

    // A guest learns the ephemeral session ID from the current owner's first snapshot.
    if (message.type === "STATE" && local.role === "GUEST") {
      const localMember = host.participants.find((item) => item.id === local.id && item.role === "GUEST");
      const owner = host.participants.find((item) => item.id === envelope.from && item.role === "OWNER");
      if (!localMember || !owner) return;
      if (!room.sessionId || message.sessionId !== room.sessionId) {
        room.applySnapshot(message.sessionId, message.revision, message.state);
        return;
      }
    }

    if (!room.sessionId) return;
    const decision = evaluateWatchRoomMessage({
      message,
      senderId: envelope.from,
      local: { participantId: local.id, role: local.role },
      sessionId: room.sessionId,
      currentRevision: room.revision,
      participants: host.participants
    });
    if (!decision.accepted) return;

    if (decision.kind === "STATE") {
      room.applySnapshot(room.sessionId!, decision.revision, decision.state);
      return;
    }

    if (handledRequests.has(decision.requestId)) return;
    handledRequests.add(decision.requestId);
    if (handledRequests.size > 500) handledRequests.delete(handledRequests.values().next().value as string);
    const next = applyPlaybackRequest(room.playback!, decision.request);
    publishOwnerState(next);
  });

  unsubscribeHost = useFree4TalkStore.subscribe((state, previous) => {
    if (state.participants !== previous.participants && state.participant?.role === "OWNER") {
      // A full snapshot doubles as join/reconnect recovery for the current roster.
      broadcastSnapshot();
    }
  });
}

export function disposeWatchRoomController(): void {
  unsubscribeMessages?.();
  unsubscribeHost?.();
  unsubscribeMessages = null;
  unsubscribeHost = null;
  handledRequests.clear();
}
