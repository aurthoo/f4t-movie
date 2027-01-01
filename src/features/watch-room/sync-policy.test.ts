import { describe, expect, it } from "vitest";
import { getMediaSyncPlan } from "./sync-policy";
import type { PlaybackState } from "./protocol";

const playback: PlaybackState = {
  movieId: 42,
  sourceId: null,
  status: "PLAYING",
  currentTime: 20,
  playbackRate: 1,
  updatedAt: 1_700_000_000_000,
};

describe("getMediaSyncPlan", () => {
  it("always mutes and pauses while Free4Talk is minimized", () => {
    expect(getMediaSyncPlan({
      displayMode: "MINIMIZED",
      playback,
      movieId: 42,
      currentTime: 0,
      paused: false,
    })).toEqual({ action: "MUTE_AND_PAUSE" });
  });

  it("does not apply a room snapshot to a different movie", () => {
    expect(getMediaSyncPlan({
      displayMode: "NORMAL",
      playback,
      movieId: 7,
      currentTime: 0,
      paused: true,
    })).toEqual({ action: "NONE" });
  });

  it("avoids seeking for small playback drift", () => {
    expect(getMediaSyncPlan({
      displayMode: "NORMAL",
      playback,
      movieId: 42,
      currentTime: 20.8,
      paused: true,
    })).toEqual({ action: "PLAY", playbackRate: 1 });
  });

  it("corrects drift only when it exceeds the threshold", () => {
    expect(getMediaSyncPlan({
      displayMode: "NORMAL",
      playback,
      movieId: 42,
      currentTime: 23,
      paused: true,
    })).toEqual({ action: "PLAY", seekTo: 20, playbackRate: 1 });
  });

  it("pauses the media element when the owner snapshot is paused", () => {
    expect(getMediaSyncPlan({
      displayMode: "NORMAL",
      playback: { ...playback, status: "PAUSED" },
      movieId: 42,
      currentTime: 20,
      paused: false,
    })).toEqual({ action: "PAUSE", playbackRate: 1 });
  });
});
