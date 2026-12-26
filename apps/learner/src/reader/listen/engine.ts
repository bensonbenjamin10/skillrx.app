import type { ListenManifest, ListenVoice } from '@skillrx/contracts';
import type { AudioPlayer, CreateAudioPlayer } from './player/port';
import { resumeAt } from './resume';
import { doneShare, holdAt, holdKey, holdPoint, leftMs, nextHold, pickVoice, revealAhead, sentenceAt, skip, startAt, tracksOf, type Cursor, type Hold, type TimedSentence, type Track } from './plan';

/**
 * `off`: not listening. `loading`: fetching the manifest or a file, until the platform says it plays. `notReady`: nothing
 * recorded for this note yet (or from here on, `rest`), or no voice on this server. `offline` / `failed`: the states of
 * board ListenStates2, each with Try again.
 */
export type ListenPhase = 'off' | 'loading' | 'playing' | 'paused' | 'notReady' | 'offline' | 'failed';

export interface ListenState {
  phase: ListenPhase;
  /** Paused by the app at a hold (a quick check, or a case's reveal before the doctor's turn), not by the doctor. */
  held: Pick<Hold, 'kind' | 'block' | 'question'> | null;
  /** `notReady` because nothing is recorded from the section in view to the note's end (some earlier section is). */
  rest: boolean;
  rate: number;
  voice: ListenVoice | null;
}

export interface EngineDeps {
  createPlayer: CreateAudioPlayer;
  manifest: () => Promise<ListenManifest>;
  /** The file's full URL with the doctor's media pass; `fresh`: the pass was refused, take a new one. */
  url: (path: string, fresh: boolean) => Promise<string>;
  /** What a failed manifest read means for the doctor. */
  failure: (e: unknown) => 'notReady' | 'offline' | 'failed';
  /** The reading line moved to another sentence (null: Listen stopped). */
  onLine: (s: TimedSentence | null) => void;
  /** The player waits at a hold: show its block. */
  onHold: (h: Hold) => void;
  /** Whether the doctor has answered this question (on screen, before or during listening): its holds are open no more. */
  answered: (questionId: string) => boolean;
  /** The last recorded section played to its end (the note's end when it is the note's last section; R1-162). */
  onEnd?: () => void;
}

/** Near a file's end, a pause the platform reports is the file ending, not a call or another app's sound. */
const END_SLACK_MS = 600;
/** Within this much playing time of a hold the player pauses on a timer, not on the next time update (250 ms apart). */
const LOOK_AHEAD_MS = 400;

/**
 * Listen's player, apart from React (R1-161): the manifest, the plan, the player port and where it is. Starts from the
 * block in view, plays each recorded section in turn to the note's end, moves the reading line by the sentence
 * timings, waits at holds (checks, and case reveals before the doctor's turn), and skips ±15 s across section ends. The
 * screen reads its state (rarely changing) and its clock (four times a second) separately, so the note does not draw
 * again as the time runs. `start` may resume from a stored listen place (R1-162).
 */
export function createListenEngine(deps: EngineDeps) {
  let state: ListenState = { phase: 'off', held: null, rest: false, rate: 1, voice: null };
  let manifest: ListenManifest | null = null;
  let tracks: Track[] = [];
  let cursor: Cursor = { track: 0, ms: 0 };
  /** The track whose file is in the player now (−1: none). */
  let loaded = -1;
  let switching = false;
  let line: string | null = null;
  let run = 0;
  let player: AudioPlayer | null = null;
  /** A refused file is tried once more with a new pass before the doctor is told (review L3). */
  let triedFresh = false;
  /** The app is out of sight on a phone or tablet; `left`: it was since the last play, so what still loads stays paused (R1-325). */
  let away = false;
  let left = false;
  let timer: ReturnType<typeof setTimeout> | null = null;
  const released = new Set<string>();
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
  const clearTimer = () => {
    if (timer !== null) clearTimeout(timer);
    timer = null;
  };
  const openIn = (t: Track) => (h: Hold) => !released.has(holdKey(t, h)) && !(h.question && deps.answered(h.question));
  /** Opens a hold, and every hold of its question (a check and the reveal it guards go together). */
  const release = (t: Track, h: Hold) => {
    for (const x of t.holds) if (x === h || (h.question && x.question === h.question)) released.add(holdKey(t, x));
  };
  /** The hold the player waits at now. */
  let waiting: { t: Track; h: Hold } | null = null;
  const heldOf = (h: Hold): ListenState['held'] => ({ kind: h.kind, block: h.block, ...(h.question ? { question: h.question } : {}) });

  /** Waits at `h` in the current track: paused a moment before it, the line on the sentence before, its block shown. */
  function wait(h: Hold) {
    clearTimer();
    waiting = { t: tracks[cursor.track]!, h };
    player?.pause();
    if (cursor.ms > holdPoint(h)) {
      cursor = { track: cursor.track, ms: holdPoint(h) };
      if (loaded === cursor.track) player?.seek(cursor.ms / 1000);
    }
    set({ phase: 'paused', held: heldOf(h) });
    moveLine();
    tick();
    deps.onHold(h);
  }

  const events = {
    time(sec: number) {
      if (switching || state.phase === 'off') return;
      const ms = Math.round(sec * 1000);
      const t = tracks[cursor.track];
      const from = cursor.ms;
      cursor = { track: cursor.track, ms };
      if (t && state.phase === 'playing') {
        const h = nextHold(t, Math.min(from, ms), openIn(t));
        if (h && h.at <= ms) return wait(h);
        if (h && timer === null && (h.at - ms) / state.rate <= LOOK_AHEAD_MS) {
          const track = cursor.track;
          timer = setTimeout(() => {
            timer = null;
            if (state.phase === 'playing' && cursor.track === track && openIn(t)(h)) wait(h);
          }, Math.max(0, (holdPoint(h) - ms) / state.rate));
        }
      }
      moveLine();
      tick();
    },
    ended() {
      if (state.phase === 'off' || switching) return;
      if (cursor.track + 1 < tracks.length) return void playTrack(cursor.track + 1, 0);
      cursor = { track: cursor.track, ms: tracks[cursor.track]?.duration ?? cursor.ms };
      deps.onEnd?.();
      stop();
    },
    failed() {
      if (state.phase === 'off') return;
      switching = false;
      loaded = -1;
      clearTimer();
      if (!triedFresh) {
        triedFresh = true;
        return void playTrack(cursor.track, cursor.ms, true);
      }
      set({ phase: 'failed', held: null });
    },
    /** The platform would not start the sound without a tap (Safari): it waits paused, and play starts it. */
    refused() {
      if (state.phase === 'off') return;
      switching = false;
      set({ phase: 'paused', held: null });
    },
    playing(on: boolean) {
      if (on) {
        switching = false;
        triedFresh = false;
        if (left && state.phase !== 'off') {
          player?.pause();
          return set({ phase: 'paused', held: state.held });
        }
      }
      if (switching) return;
      if (on && (state.phase === 'loading' || state.phase === 'paused')) set({ phase: 'playing', held: null });
      const nearEnd = (tracks[cursor.track]?.duration ?? 0) - cursor.ms < END_SLACK_MS;
      if (!on && state.phase === 'playing' && !nearEnd) {
        clearTimer();
        set({ phase: 'paused', held: null });
      }
    },
  };

  const ensurePlayer = () => (player ??= deps.createPlayer(events));
  /** Inside the doctor's tap: the player may play later, unless the app is already out of sight. */
  const ready = () => void ((left = away), ensurePlayer().prime());
  /** A later start, skip or stop has taken over from run `mine`. */
  const overtaken = (mine: number) => mine !== run || state.phase === 'off';

  /**
   * Loads track `i` at `ms` and plays it, unless the doctor paused meanwhile (review M2) or it lands on a hold. The
   * phase stays `loading` until the platform says it plays, so no player shows before a file that will not load (U4).
   */
  async function playTrack(i: number, ms: number, fresh = false) {
    const mine = ++run;
    clearTimer();
    const t = tracks[i];
    if (!t) return stop();
    const h = holdAt(t, ms, openIn(t));
    cursor = { track: i, ms: h ? holdPoint(h) : ms };
    moveLine();
    tick();
    // The line's move may have stopped Listen (the meter's stop at this section's first sentence; review H1).
    if (overtaken(mine)) return;
    switching = true;
    if (state.phase !== 'playing' && state.phase !== 'paused') set({ phase: 'loading', held: null });
    let url: string;
    try {
      url = await deps.url(t.path, fresh);
    } catch (e) {
      if (mine !== run) return;
      switching = false;
      return set({ phase: deps.failure(e) === 'offline' ? 'offline' : 'failed', held: null });
    }
    if (overtaken(mine)) return;
    loaded = i;
    const play = !h && !left && state.phase !== 'paused';
    ensurePlayer().load(url, cursor.ms / 1000, state.rate, play);
    if (play) return;
    switching = false;
    if (h) wait(h);
    else if (state.phase !== 'paused') set({ phase: 'paused', held: null });
  }

  /** Play: after a hold, the doctor goes on (a check skipped, or the reveal heard). */
  function resume() {
    if (state.phase !== 'paused' || away) return;
    left = false;
    if (waiting && state.held) release(waiting.t, waiting.h);
    waiting = null;
    set({ phase: 'playing', held: null });
    if (loaded !== cursor.track) return void playTrack(cursor.track, cursor.ms);
    player?.play();
  }

  function pause() {
    if (state.phase !== 'playing') return;
    clearTimer();
    waiting = null;
    player?.pause();
    set({ phase: 'paused', held: null });
  }

  function stop() {
    run++;
    waiting = null;
    switching = false;
    clearTimer();
    player?.pause();
    set({ phase: 'off', held: null, rest: false });
    moveLine();
    tick();
  }

  async function begin(ids: readonly string[], inView: string | null, from?: { sectionId: string; sentenceId: string | null }) {
    const mine = ++run;
    triedFresh = false;
    set({ phase: 'loading', held: null, rest: false });
    try {
      manifest ??= await deps.manifest();
    } catch (e) {
      if (mine === run) set({ phase: deps.failure(e) });
      return;
    }
    if (mine !== run) return;
    const pick = pickVoice(manifest);
    tracks = pick.voice ? tracksOf(manifest, pick.voice) : [];
    const at = (from ? resumeAt(tracks, from.sectionId, from.sentenceId) : null) ?? startAt(tracks, ids, inView);
    if (!pick.voice || !at) {
      const rest = tracks.length > 0;
      manifest = null;
      return set({ phase: 'notReady', voice: null, rest });
    }
    set({ voice: pick.voice });
    await playTrack(at.track, at.ms);
  }

  /** Moves to `to` (a skip): within the loaded file by seeking, otherwise by loading the other one. */
  function moveTo(to: Cursor) {
    const t = tracks[to.track];
    if (!t) return;
    clearTimer();
    const h = holdAt(t, to.ms, openIn(t));
    if (loaded === to.track) {
      cursor = h ? { track: to.track, ms: holdPoint(h) } : to;
      player?.seek(cursor.ms / 1000);
      if (h) return wait(h);
      moveLine();
      return tick();
    }
    if (state.phase === 'paused') {
      cursor = h ? { track: to.track, ms: holdPoint(h) } : to;
      waiting = h ? { t, h } : null;
      set({ held: h ? heldOf(h) : null });
      moveLine();
      tick();
      if (h) deps.onHold(h);
      return;
    }
    void playTrack(to.track, to.ms);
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
    /** Listen, from the block in view (the door: the reader bar's Listen button). Call it inside the tap. */
    start(ids: readonly string[], inView: string | null, from?: { sectionId: string; sentenceId: string | null }) {
      ready();
      void begin(ids, inView, from);
    },
    /**
     * Time left (ms at 1×) from a stored listen place to the note's end, for "Resume listening · 6 min left" (UX U11).
     * Reads the manifest when it has not been read; null when it cannot be, or the place is not playable here.
     */
    async leftFrom(from: { sectionId: string; sentenceId: string | null }): Promise<number | null> {
      try {
        manifest ??= await deps.manifest();
      } catch {
        return null;
      }
      const pick = pickVoice(manifest);
      if (!pick.voice) return null;
      const all = tracksOf(manifest, pick.voice);
      const at = resumeAt(all, from.sectionId, from.sentenceId);
      return at ? leftMs(all, at) : null;
    },
    /** The manifest playing (its phrases and checks' files), or null; and its recorded sections in the voice. */
    manifest: () => manifest,
    tracks: (): readonly Track[] => tracks,
    /** Where the voice is: its track and ms into that file (Watch later's phrase and stop rules, R1-163 M3, U2). */
    at: (): { track: number; ms: number } => ({ ...cursor }),
    /** Where the line is: its section, sentence and voice (for the listen place), or null while nothing is said. */
    place() {
      const t = tracks[cursor.track];
      const s = t ? sentenceAt(t.sentences, cursor.ms) : null;
      return t && s && state.voice ? { sectionId: t.id, sentenceId: s.id, voice: state.voice } : null;
    },
    /** Try again after `offline`, `failed` or `notReady`: from where it stopped, or from the block in view. */
    retry(ids: readonly string[], inView: string | null) {
      ready();
      triedFresh = false;
      if ((state.phase === 'failed' || state.phase === 'offline') && tracks.length > 0) return void playTrack(cursor.track, cursor.ms);
      manifest = null;
      void begin(ids, inView);
    },
    pause,
    /** The app went out of sight (`true`: the voice pauses, a file not yet started too, and nothing starts it) or is back (it waits for play). */
    setAway(on: boolean) {
      away = on;
      if (!on) return;
      left = true;
      pause();
      player?.pause();
      if (state.phase === 'loading' && loaded === cursor.track) events.refused();
    },
    resume,
    /**
     * The doctor answered a question on screen: its holds open, and a voice waiting at one goes on (unless `goOn` is
     * false: the doctor paused while Rx said the verdict, so it waits for play; review L2).
     */
    answered(questionId: string, goOn = true) {
      for (const t of tracks) for (const h of t.holds) if (h.question === questionId) release(t, h);
      if (goOn && state.phase === 'paused' && state.held?.question === questionId) resume();
    },
    /** ±15 s (the bar, ← → on the web), across section ends; forward never past an open reveal. */
    skipBy(delta: number) {
      if (state.phase !== 'playing' && state.phase !== 'paused') return;
      const to = skip(tracks, cursor, delta);
      const stopAt = delta > 0 ? revealAhead(tracks, cursor, to, (t, h) => openIn(t)(h)) : null;
      moveTo(stopAt ?? to);
    },
    setRate(rate: number) {
      player?.setRate(rate);
      set({ rate });
    },
    stop,
    /** The note was loaded again (a new version): its manifest and holds are read afresh at the next start (review L2). */
    forget() {
      stop();
      manifest = null;
      tracks = [];
      released.clear();
      cursor = { track: 0, ms: 0 };
    },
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
