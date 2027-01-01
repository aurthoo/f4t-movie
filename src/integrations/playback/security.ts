import { playbackSourceSchema } from "./schema";
import type { PlaybackSource, PlaybackSourceValidation } from "./types";

export function validatePlaybackSource(
  input: unknown,
  allowedHosts: readonly string[]
): PlaybackSourceValidation {
  const parsed = playbackSourceSchema.safeParse(input);
  if (!parsed.success) {
    return { valid: false, code: "INVALID_SOURCE", message: "The playback source metadata is invalid." };
  }

  const source = parsed.data as PlaybackSource;
  let mediaUrl: URL;
  let evidenceUrl: URL;
  try {
    mediaUrl = new URL(source.mediaUrl);
    evidenceUrl = new URL(source.rights.evidenceUrl);
  } catch {
    return { valid: false, code: "INVALID_SOURCE", message: "The source or rights evidence URL is invalid." };
  }

  if (mediaUrl.protocol !== "https:" || evidenceUrl.protocol !== "https:") {
    return { valid: false, code: "UNSUPPORTED_PROTOCOL", message: "Playback and rights evidence must use HTTPS." };
  }

  if (mediaUrl.username || mediaUrl.password || evidenceUrl.username || evidenceUrl.password) {
    return { valid: false, code: "INVALID_SOURCE", message: "URLs containing embedded credentials are not accepted." };
  }

  const host = mediaUrl.hostname.toLowerCase();
  const permitted = allowedHosts.some((allowed) => {
    const normalized = allowed.trim().toLowerCase();
    return normalized.length > 0 && host === normalized;
  });
  if (!permitted) {
    return { valid: false, code: "HOST_NOT_ALLOWED", message: "This media host has not been approved by the application." };
  }

  if (!source.rights.status || !source.rights.evidenceUrl || !source.rights.reviewedAt) {
    return { valid: false, code: "RIGHTS_NOT_VERIFIED", message: "Documented playback rights are required." };
  }

  return { valid: true };
}

export function getAuthorizedMediaHosts(value = import.meta.env.VITE_AUTHORIZED_MEDIA_HOSTS ?? ""): string[] {
  return [...new Set(value.split(",").map((host) => host.trim().toLowerCase()).filter(Boolean))];
}
