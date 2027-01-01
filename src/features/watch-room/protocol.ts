import { z } from "zod";

/**
 * App-level messages travel inside Free4Talk's MESSAGE envelope.
 * Sender identity MUST come from the trusted host-provided `from` field,
 * never from a field inside this payload.
 */
export const WATCH_ROOM_NAMESPACE = "f4t-movie" as const;
export const WATCH_ROOM_PROTOCOL_VERSION = 2 as const;

const sessionIdSchema = z.string().min(8).max(96);
const requestIdSchema = z.string().min(8).max(96);

export const playbackStateSchema = z.object({
  movieId: z.number().int().positive(),
  /** Exact catalog source chosen by the host; null means no source selected. */
  sourceId: z.string().min(1).max(128).nullable(),
  status: z.enum(["PLAYING", "PAUSED"]),
  currentTime: z.number().finite().min(0),
  playbackRate: z.number().finite().min(0.25).max(4),
  updatedAt: z.number().int().positive()
}).strict();

export const playbackRequestSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("PLAY") }).strict(),
  z.object({ action: z.literal("PAUSE") }).strict(),
  z.object({ action: z.literal("SEEK"), currentTime: z.number().finite().min(0) }).strict(),
  z.object({ action: z.literal("CHANGE_MOVIE"), movieId: z.number().int().positive() }).strict()
]);

const baseMessageSchema = z.object({
  namespace: z.literal(WATCH_ROOM_NAMESPACE),
  version: z.literal(WATCH_ROOM_PROTOCOL_VERSION),
  sessionId: sessionIdSchema
});

export const watchRoomMessageSchema = z.discriminatedUnion("type", [
  baseMessageSchema.extend({
    type: z.literal("STATE"),
    revision: z.number().int().nonnegative(),
    state: playbackStateSchema
  }).strict(),
  baseMessageSchema.extend({
    type: z.literal("REQUEST"),
    requestId: requestIdSchema,
    request: playbackRequestSchema
  }).strict(),
  baseMessageSchema.extend({
    type: z.literal("END"),
    reason: z.enum(["OWNER_ENDED", "OWNER_LEFT"]),
    endedAt: z.number().int().positive()
  }).strict()
]);

export type PlaybackState = z.infer<typeof playbackStateSchema>;
export type PlaybackRequest = z.infer<typeof playbackRequestSchema>;
export type WatchRoomMessage = z.infer<typeof watchRoomMessageSchema>;

export function parseWatchRoomMessage(input: unknown) {
  return watchRoomMessageSchema.safeParse(input);
}

export function createStateMessage(input: {
  sessionId: string;
  revision: number;
  state: PlaybackState;
}): WatchRoomMessage {
  return watchRoomMessageSchema.parse({
    namespace: WATCH_ROOM_NAMESPACE,
    version: WATCH_ROOM_PROTOCOL_VERSION,
    type: "STATE",
    ...input
  });
}

export function createEndMessage(input: {
  sessionId: string;
  reason: "OWNER_ENDED" | "OWNER_LEFT";
  endedAt?: number;
}): WatchRoomMessage {
  return watchRoomMessageSchema.parse({
    namespace: WATCH_ROOM_NAMESPACE,
    version: WATCH_ROOM_PROTOCOL_VERSION,
    type: "END",
    endedAt: Date.now(),
    ...input
  });
}

export function createPlaybackRequest(input: {
  sessionId: string;
  requestId: string;
  request: PlaybackRequest;
}): WatchRoomMessage {
  return watchRoomMessageSchema.parse({
    namespace: WATCH_ROOM_NAMESPACE,
    version: WATCH_ROOM_PROTOCOL_VERSION,
    type: "REQUEST",
    ...input
  });
}
