import type { ListenManifest, ListenVoice } from '@skillrx/contracts';
import type { AudioPlayer, CreateAudioPlayer } from './player/port';
import { checkCrossed, doneShare, leftMs, pickVoice, sentenceAt, skip, startTrack, tracksOf, type Cursor, type TimedSentence, type Track } from './plan';

/**
 * `off`: not listening. `loading`: fetching the manifest or a file. `notReady`: nothing recorded for this note yet (or
 * no voice on this server). `offline` / `failed`: the states of board ListenStates2, each with Try again.
 */
export type ListenPhase = 'off' | 'loading' | 'playing' | 'paused' | 'notReady' | 'offline' | 'failed';

export interface ListenState {
  phase: ListenPhase;
  /** Paused by the app at a quick check (the doctor answers on screen, then plays on), not by the doctor. */
  atCheck: boolean;
  rate: number;
  voice: ListenVoice | null;
}

export interface EngineDeps {
  createPlayer: CreateAudioPlayer;
  manifest: () => Promise<ListenManifest>;
  /** The file's full URL with the doctor's media pass. */
  url: (path: string) => Promise<string>;
  /** What a failed manifest read means for the doctor. */
  failure: (e: unknown) => 'notReady' | 'offline' | 'failed';
  /** The reading line moved to another sentence (null: Listen stopped). */
  onLine: (s: TimedSentence | null) => void;
  /** The player stopped at a quick check: show it. */
  onCheck: (block: string) => void;
}

/** Near a file's end, a pause the platform reports is the file ending, not a call or another app's sound. */
const END_SLACK_MS = 600;

/**
 * Listen's player, apart from React (R1-161): the manifest, the plan, the player port and where it is. Starts from the
 * section in view, plays each recorded section in turn to the note's end, moves the reading line by the sentence
 * timings, stops at a quick check, and skips ±15 s across section ends. The screen reads its state (rarely changing)
 * and its clock (four times a second) separately, so the note does not draw again as the time runs.
 */
export function createListenEngine(deps: EngineDeps) {
  let state: ListenState = { phase: 'off', atCheck: false, rate: 1, voice: null };
  let manifest: ListenManifest | null = null;
  let tracks: Track[] = [];
  let cursor: Cursor = { track: 0, ms: 0 };
  /** The track whose file is in the player now (−1: none). */
  let loaded = -1;
  let switching = false;
  let line: string | null = null;
  let run = 0;
  let player: AudioPlayer | null = null;
  const stateListeners = new Set<() => void>();
  const clockListeners = new Set<() => void>();

  const set = (patch: Partial<ListenState>) => {
    state = { ...state, ...patch };
    for (const l of stateListeners) l();
  };
  const tick = () => {
    for (const l of clockListeners) l();
  };
  const moveLine = () => {
    const s = state.phase === 'off' ? null : sentenceAt(tracks[cursor.track]?.sentences ?? [], cursor.ms);
    if ((s?.id ?? null) === line) return;
    line = s?.id ?? null;
    deps.onLine(s);
  };

  const events = {
    time(sec: number) {
      if (switching || state.phase === 'off') return;
      const ms = Math.round(sec * 1000);
      const t = tracks[cursor.track];
      const check = t && state.phase === 'playing' ? checkCrossed(t, cursor.ms, ms) : null;
      cursor = { track: cursor.track, ms };
      moveLine();
      tick();
      if (check) {
        player?.pause();
        set({ phase: 'paused', atCheck: true });
        deps.onCheck(check.block);
      }
    },
    ended() {
      if (state.phase === 'off' || switching) return;
      if (cursor.track + 1 < tracks.length) return void playTrack(cursor.track + 1, 0);
      cursor = { track: cursor.track, ms: tracks[cursor.track]?.duration ?? cursor.ms };
      stop();
    },
    failed() {
      if (state.phase === 'off') return;
      switching = false;
      loaded = -1;
      set({ phase: 'failed', atCheck: false });
    },
    playing(on: boolean) {
      if (on) switching = false;
      if (switching) return;
      if (on && state.phase === 'paused') set({ phase: 'playing', atCheck: false });
      const nearEnd = (tracks[cursor.track]?.duration ?? 0) - cursor.ms < END_SLACK_MS;
      if (!on && state.phase === 'playing' && !nearEnd) set({ phase: 'paused', atCheck: false });
    },
  };

  const ensurePlayer = () => (player ??= deps.createPlayer(events));

  async function playTrack(i: number, ms: number) {
    const mine = ++run;
    const t = tracks[i];
    if (!t) return stop();
    cursor = { track: i, ms };
    moveLine();
    tick();
    switching = true;
    if (state.phase !== 'playing') set({ phase: 'loading', atCheck: false });
    let url: string;
    try {
      url = await deps.url(t.path);
    } catch (e) {
      if (mine !== run) return;
      switching = false;
      return set({ phase: deps.failure(e) === 'offline' ? 'offline' : 'failed' });
    }
    if (mine !== run || state.phase === 'off') return;
    loaded = i;
    ensurePlayer().load(url, ms / 1000, state.rate);
    set({ phase: 'playing', atCheck: false });
  }

  function stop() {
    run++;
    switching = false;
    player?.pause();
    set({ phase: 'off', atCheck: false });
    moveLine();
    tick();
  }

  async function begin(ids: readonly string[], inView: string | null) {
    const mine = ++run;
    set({ phase: 'loading', atCheck: false });
    try {
      manifest ??= await deps.manifest();
    } catch (e) {
      if (mine === run) set({ phase: deps.failure(e) });
      return;
    }
    if (mine !== run) return;
    const pick = pickVoice(manifest);
    tracks = pick.voice ? tracksOf(manifest, pick.voice) : [];
    const from = startTrack(tracks, ids, inView);
    if (!pick.voice || from < 0) {
      manifest = null;
      return set({ phase: 'notReady', voice: null });
    }
    set({ voice: pick.voice });
    await playTrack(from, 0);
  }

  return {
    get: () => state,
    subscribe(l: () => void) {
      stateListeners.add(l);
      return () => void stateListeners.delete(l);
    },
    subscribeClock(l: () => void) {
      clockListeners.add(l);
      return () => void clockListeners.delete(l);
    },
    /** Where it is: ms left to the note's end (at 1×), how far through (0–1), and the section's title. */
    clock: () => ({ left: leftMs(tracks, cursor), share: doneShare(tracks, cursor), section: tracks[cursor.track]?.title ?? '' }),
    /** A number that changes as the clock moves (half-seconds through the note), for a screen that reads `clock`. */
    clockKey: () => cursor.track * 1e6 + Math.floor(cursor.ms / 500),
    /** Listen, from the section holding `inView` (the door: the reader bar's Listen button). */
    start: (ids: readonly string[], inView: string | null) => void begin(ids, inView),
    /** Try again after `offline`, `failed` or `notReady`: from where it stopped, or from the section in view. */
    retry(ids: readonly string[], inView: string | null) {
      if (state.phase === 'failed' || (state.phase === 'offline' && tracks.length > 0)) return void playTrack(cursor.track, cursor.ms);
      manifest = null;
      void begin(ids, inView);
    },
    pause() {
      if (state.phase !== 'playing') return;
      player?.pause();
      set({ phase: 'paused', atCheck: false });
    },
    resume() {
      if (state.phase !== 'paused') return;
      if (loaded !== cursor.track) return void playTrack(cursor.track, cursor.ms);
      player?.play();
      set({ phase: 'playing', atCheck: false });
    },
    /** ±15 s (the bar, ← → on the web), across section ends. */
    skipBy(delta: number) {
      if (state.phase !== 'playing' && state.phase !== 'paused') return;
      const to = skip(tracks, cursor, delta);
      if (to.track === cursor.track && loaded === to.track) {
        cursor = to;
        player?.seek(to.ms / 1000);
        moveLine();
        return tick();
      }
      if (state.phase === 'paused') {
        cursor = to;
        moveLine();
        return tick();
      }
      void playTrack(to.track, to.ms);
    },
    setRate(rate: number) {
      player?.setRate(rate);
      set({ rate });
    },
    stop,
    /** The reader closed: the sound goes for good. */
    dispose() {
      stop();
      player?.release();
      player = null;
      loaded = -1;
    },
  };
}

export type ListenEngine = ReturnType<typeof createListenEngine>;
