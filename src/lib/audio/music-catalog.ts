/**
 * The soundtrack: one MP3 each under /music/,
 * loudness-matched to -16 LUFS (each one's remainder in gainDb). Each track belongs to one pool, and the music director
 * picks the pool from where the player is (music-director.ts): the menus, a race, the results and replays, or the
 * career's pre-race show (a cue cut to its scenes).
 */
import { text as tx } from "@/lib/text";
import type { ShowMarkers } from "@/lib/show/show-timeline";
import { withBasePath } from "@/lib/base-path";
import { GALANTE_TRACKS } from "./galante-tracks";

/** The menus, a race, the flag and after; and the career's pre-race show (its own cue, never shuffled with the rest) */
export type MusicPool = "menu" | "race" | "results" | "show";

export interface MusicTrack {
  /** The file's name under /music/ and the id the settings keep */
  id: string;
  title: string;
  composer: string;
  performer: string;
  /** Its pool; "any" plays in the menus, races and results alike (inPool) */
  pool: MusicPool | "any";
  /** The file's level against the -16 LUFS target: what the player adds to match the others (scripts/audio/music-cues.ts) */
  gainDb: number;
  /**
   * Where a play from the top starts (s): past the head silence, or for a race track with a quiet opening, at its first
   * loud section, so the music arrives at the lights out instead of under the engine
   */
  startS?: number;
  /** Where the music ends before a silent tail (s): the next track starts there; the file's end without one */
  endS?: number;
  licence: "CC0" | "Public domain" | "All rights reserved";
  /** Where the recording comes from */
  source: string;
  /** One of these opens the menus the first time they play */
  opener?: boolean;
  /** The pre-race show's cue: where its sections fall, the scenes cut to them (show-timeline.ts) */
  show?: ShowMarkers;
}

/**
 * FLUX Racing's soundtrack: every song of Galante's (the GALANTE folder), generated into galante-tracks.ts by
 * scripts/audio/galante-catalog.mjs. Every one is in the "any" pool: the menus, the races and the results all shuffle
 * the whole catalogue. The files are hosted beside the game, never committed (all rights reserved, not AGPL).
 */
export const MUSIC_TRACKS: readonly MusicTrack[] = GALANTE_TRACKS;

/** Whether `track` plays in `pool`: its own pool, or every pool but the pre-race show's cue for an "any" track */
export const inPool = (track: MusicTrack, pool: MusicPool): boolean =>
  track.pool === pool || (track.pool === "any" && pool !== "show");

/** The pool a track's switch is listed under in the settings: an "any" track under the race's */
export const settingsPool = (track: MusicTrack): MusicPool => (track.pool === "any" ? "race" : track.pool);

/** The pre-race show's sections, from its cue */
export const SHOW_CUE_MARKERS: ShowMarkers | undefined = MUSIC_TRACKS.find((t) => t.pool === "show" && t.show)?.show;

export const MUSIC_TRACK_IDS: ReadonlySet<string> = new Set(MUSIC_TRACKS.map((t) => t.id));

export const musicTrack = (id: string): MusicTrack | undefined => MUSIC_TRACKS.find((t) => t.id === id);

export const musicUrl = (track: MusicTrack): string => withBasePath(`/music/${track.id}.mp3`);

export const POOL_LABEL: Record<MusicPool, string> = {
  get menu() { return tx("game.music.poolMenu"); },
  get race() { return tx("game.music.poolRace"); },
  get results() { return tx("game.music.poolResults"); },
  get show() { return tx("game.music.poolShow"); },
};
