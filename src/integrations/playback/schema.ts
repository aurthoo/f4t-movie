import { z } from "zod";

const httpsUrlSchema = z.string().url().refine((value) => {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}, "URL must use HTTPS");

export const playbackSourceSchema = z.object({
  id: z.string().min(1).max(120),
  movieId: z.number().int().positive(),
  providerId: z.literal("html5"),
  mediaUrl: httpsUrlSchema,
  mimeType: z.string().regex(/^video\/[a-z0-9.+-]+$/i),
  label: z.string().min(1).max(80),
  rights: z.object({
    status: z.enum(["public-domain", "authorized"]),
    evidenceUrl: httpsUrlSchema,
    reviewedAt: z.string().datetime(),
    licenseUrl: httpsUrlSchema.optional(),
    attributionText: z.string().min(10).max(500).optional(),
    territories: z.array(z.string().min(2).max(3)).optional()
  }).strict()
}).strict();

export type ParsedPlaybackSource = z.infer<typeof playbackSourceSchema>;
