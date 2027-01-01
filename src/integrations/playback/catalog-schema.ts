import { z } from "zod";
import { playbackSourceSchema } from "./schema";

/**
 * A catalog entry is intentionally stricter than a raw playback source.
 * The reviewer must record what was checked and when the review happened.
 */
export const playbackCatalogEntrySchema = playbackSourceSchema.extend({
  rights: playbackSourceSchema.shape.rights.extend({
    permissionScope: z.enum(["streaming-and-embedding", "streaming-only"]),
    reviewNotes: z.string().min(20).max(2000),
    reviewedBy: z.string().min(2).max(120),
    licenseUrl: z.string().url().refine((value) => new URL(value).protocol === "https:"),
    attributionText: z.string().min(10).max(500),
  }).strict(),
}).strict();

export const playbackCatalogSchema = z.array(playbackCatalogEntrySchema)
  .superRefine((entries, context) => {
    const ids = new Set<string>();
    const movieSourcePairs = new Set<string>();

    entries.forEach((entry, index) => {
      if (ids.has(entry.id)) {
        context.addIssue({ code: z.ZodIssueCode.custom, path: [index, "id"], message: "Catalog source IDs must be unique." });
      }
      ids.add(entry.id);

      const pair = `${entry.movieId}:${entry.id}`;
      if (movieSourcePairs.has(pair)) {
        context.addIssue({ code: z.ZodIssueCode.custom, path: [index], message: "Duplicate movie/source entry." });
      }
      movieSourcePairs.add(pair);
    });
  });

export type PlaybackCatalogEntry = z.infer<typeof playbackCatalogEntrySchema>;
