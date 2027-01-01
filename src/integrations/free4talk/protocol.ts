import { z } from "zod";

export const participantSchema = z.object({
  id: z.string().min(1).max(128),
  role: z.enum(["OWNER", "GUEST"])
}).strict();

export const participantListSchema = z.array(participantSchema).max(200);

export const free4TalkParentMessageSchema = z.discriminatedUnion("cmd", [
  z.object({ cmd: z.literal("ME"), data: z.unknown() }),
  z.object({ cmd: z.literal("PARTICIPANT_LIST"), data: z.unknown() }),
  z.object({ cmd: z.literal("DISPLAY_MODE"), data: z.enum(["NORMAL", "MINIMIZED"]) }),
  z.object({ cmd: z.literal("READY") }),
  z.object({
    cmd: z.literal("MESSAGE"),
    from: z.string().min(1).max(128),
    protocol: z.enum(["TCP", "UDP"]).optional(),
    data: z.unknown()
  })
]);

export const free4TalkMessageSchema = z.object({
  cmd: z.literal("MESSAGE"),
  from: z.string().min(1).max(128),
  protocol: z.enum(["TCP", "UDP"]).optional(),
  data: z.unknown()
});

export type Participant = z.infer<typeof participantSchema>;
export type Free4TalkMessage = z.infer<typeof free4TalkMessageSchema>;
