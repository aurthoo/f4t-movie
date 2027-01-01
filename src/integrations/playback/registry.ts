import type { PlaybackProvider, PlaybackSource } from "./types";

const providers = new Map<string, PlaybackProvider>();

export const html5PlaybackProvider: PlaybackProvider = {
  id: "html5",
  label: "HTML5 video",
  supports: (source: PlaybackSource) => source.providerId === "html5" && source.mimeType.startsWith("video/")
};

providers.set(html5PlaybackProvider.id, html5PlaybackProvider);

export function getPlaybackProvider(id: string): PlaybackProvider | undefined {
  return providers.get(id);
}

export function listPlaybackProviders(): PlaybackProvider[] {
  return [...providers.values()];
}
