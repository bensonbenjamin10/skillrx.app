import { RX_AUTO_STEPS_MAX, type Action, type ActionOrigin, type Block, type RxAnchor, type RxMark, type RxPart } from '@skillrx/contracts';
import { clock } from '../blocks/media/video/videoTime';

/**
 * "Show me" (boards Rx2ShowPhone, Rx2ShowTablet, Rx2PicturePhone, Rx2VideoWeb, Rx2States2; ADR-0009): Rx's marks of
 * one answer on the note, the one picture label or part of a video it points at, and the walk through them one step at
 * a time. Rx suggests and the doctor taps Next step; Rx steps by itself only while "Let Rx move the screen" is on, and
 * a tap on the note pauses it. Pure: `useShowMe` keeps it and acts through the dispatcher.
 */
/** The element id of Rx's strip under the note (and of the bar that takes its place on a phone): the web's keyboard is put there. */
export const RX_STRIP_ID = 'rx-strip';

/**
 * The label of the note's picture, or the part of its video, that an answer points at: the walk's last step, after the
 * marks. `text`: the strip's line for it ("Label 2, Horizontal fissure", "Finding a vegetation, 0:42 to 1:30"). `n`: the
 * label's number on the picture; null when the picture no longer has it.
 */
export type MediaStep = { kind: 'label'; block: string; label: string; n: number | null; text: string } | { kind: 'clip'; block: string; chapter: string | null; from: number; to: number; text: string };

/** "0:42 to 1:30". */
export const span = (from: number, to: number): string => `${clock(from)} to ${clock(to)}`;

/** The media step of an answer's parts, read against the note's blocks (a label is called by its number on the picture). An answer has at most one. */
export function mediaStep(parts: readonly RxPart[], blocks: readonly Block[]): MediaStep | null {
  for (const p of parts) {
    if (p.type === 'label') {
      const b = blocks.find((x) => x.id === p.block);
      const i = b?.type === 'labelled-image' ? b.labels.findIndex((l) => l.id === p.label) : -1;
      // A label written "Name: what it shows" is called by its name; the picture's own row says the rest.
      return { kind: 'label', block: p.block, label: p.label, n: i < 0 ? null : i + 1, text: i < 0 ? p.text : `Label ${i + 1}, ${p.text.split(': ')[0]}` };
    }
    if (p.type === 'clip') {
      // The part is its seconds: a chapter the note's video does not have (a later version) is only left unnamed.
      const b = blocks.find((x) => x.id === p.block);
      const lost = b?.type === 'video' && !!p.chapter && !b.chapters.some((c) => c.id === p.chapter!.id);
      const chapter = lost ? null : (p.chapter?.id ?? null);
      return { kind: 'clip', block: p.block, chapter, from: p.from, to: p.to, text: `${p.chapter?.title ?? p.title}, ${span(p.from, p.to)}` };
    }
  }
  return null;
}

export interface Show {
  /** The ask whose answer these marks are from. */
  turn: string;
  /** The marks drawn in the note, in the order of their numbers. */
  marks: readonly RxMark[];
  /** The picture label or video part shown after the marks. With no marks, it is the whole show. */
  media: MediaStep | null;
  /** The step Rx is on (the marks in order, then the media); null while they are only shown and the walk has not started. */
  step: number | null;
  /** "Let Rx move the screen" is on. */
  moving: boolean;
  paused: boolean;
  /** The steps Rx has taken by itself in this walk. */
  moved: number;
  /** Rx took the step it is on by itself (the timer), not on the doctor's tap. */
  auto: boolean;
}

export const shown = (turn: string, marks: readonly RxMark[], moving: boolean, media: MediaStep | null = null): Show => ({ turn, marks: [...marks].sort((a, b) => a.n - b.n), media, step: null, moving, paused: false, moved: 0, auto: false });

/** How many steps the walk has. */
export const steps = (s: Show): number => s.marks.length + (s.media ? 1 : 0);

/**
 * The walk at the mark numbered `n` (the first when it is not one of these): "Show me", or a tapped number. From no
 * walk, a new one begins, and Rx's own steps are counted from here.
 */
export function at(s: Show, n?: number): Show {
  const i = n === undefined ? 0 : s.marks.findIndex((m) => m.n === n);
  return { ...s, step: Math.max(0, i), paused: false, auto: false, moved: s.step === null ? 0 : s.moved };
}

const last = (s: Show): boolean => s.step !== null && s.step >= steps(s) - 1;

/** The next step; `byRx`: Rx took it by itself. The last step stays the last. */
export const next = (s: Show, byRx = false): Show => (s.step === null || last(s) ? s : { ...s, step: s.step + 1, moved: s.moved + (byRx ? 1 : 0), auto: byRx });
/**
 * The step before; from the first, back to all the marks shown and no walk. While Rx moves the screen, going back is
 * the doctor taking over, as a tap on the note is: Rx waits there (or it would step forward again a moment later).
 */
export const back = (s: Show): Show => (s.step === null ? s : s.step === 0 ? { ...s, step: null, paused: false, auto: false } : { ...s, step: s.step - 1, auto: false, paused: s.moving });
export const setMoving = (s: Show, moving: boolean): Show => ({ ...s, moving, paused: false });
/** A tap on the note, or Pause: Rx waits. Only a walk Rx is moving can be paused. */
export const pause = (s: Show): Show => (s.moving && s.step !== null && !last(s) ? { ...s, paused: true } : s);
/** Rx's own step could not be shown (the dispatcher refused it): it waits rather than walk on unseen. */
export const held = (s: Show): Show => (s.moving && s.step !== null ? { ...s, paused: true } : s);
export const resume = (s: Show): Show => ({ ...s, paused: false });

/** Rx takes the next step by itself now: the switch is on, nothing paused it, there is a next step, and it has not moved too often. */
export const stepsItself = (s: Show): boolean => s.moving && !s.paused && s.step !== null && !last(s) && s.moved < RX_AUTO_STEPS_MAX;

/** The number of the mark that is lit: the step Rx is on; null while every mark is (no walk); 0 on the media step (no mark is). */
export const litOf = (s: Show | null): number | null => (s && s.step !== null ? (s.marks[s.step]?.n ?? 0) : null);
export const markAt = (s: Show): RxMark | null => (s.step === null ? null : (s.marks[s.step] ?? null));
/** The walk is on the picture label or the video part. */
export const onMedia = (s: Show): boolean => s.step !== null && s.step >= s.marks.length && !!s.media;
/** The words of the step Rx is on. */
export const wordsAt = (s: Show): string | null => (s.step === null ? null : (s.marks[s.step]?.label ?? s.media?.text ?? null));

export interface StripView {
  /** The quiet top line: "Rx is showing you · 2 of 3", "Paused · 2 of 3", or "Rx is showing you" before the walk. */
  line: string;
  /** The step's own words, or how many places are marked. */
  text: string;
  walking: boolean;
  /** The left button of the pair: back (to the answer, or a step), or Pause and Resume while Rx moves the screen. */
  left: 'back' | 'pause' | 'resume';
  right: 'next' | 'done';
  /** "Let Rx move the screen" is offered: there is more than one step. */
  canMove: boolean;
  /** Rx lit something in the note that goes at the end: its marks, or a picture's label. A playing video is not one. */
  marks: boolean;
}

/** What the strip says and offers for a show, the same at every size. */
export function stripOf(s: Show): StripView {
  const n = steps(s);
  const canMove = n > 1;
  const marks = s.marks.length > 0 || s.media?.kind === 'label';
  // One place is named; several are counted.
  if (s.step === null) return { line: 'Rx is showing you', text: n === 1 ? (s.marks[0]?.label ?? s.media!.text) : `${n} places from this answer`, walking: false, left: 'back', right: 'next', canMove, marks };
  const end = last(s);
  const waits = s.moving && s.paused && !end;
  return {
    line: `${waits ? 'Paused' : 'Rx is showing you'} · ${s.step + 1} of ${n}`,
    text: wordsAt(s) ?? '',
    walking: true,
    left: !s.moving || end ? 'back' : s.paused ? 'resume' : 'pause',
    right: end ? 'done' : 'next',
    canMove,
    marks,
  };
}

/** A mark's place as an action names it. */
export const anchorOf = (m: RxMark): RxAnchor => ({ block: m.block, ...(m.part ? { part: m.part } : {}), ...(m.cell === null ? {} : { cell: m.cell }), ...(m.range && m.range[1] > m.range[0] ? { range: m.range } : {}) });
/** Rx draws a mark on the overlay (`reader.highlight`), and shows the doctor where it is (`reader.open`). */
export const highlightOf = (m: RxMark): Action => ({ name: 'reader.highlight', input: { anchor: anchorOf(m), n: m.n, label: m.label.slice(0, 200) } });
export const openOf = (m: RxMark): Action => ({ name: 'reader.open', input: { anchor: anchorOf(m) } });
/** Rx lights the label on the note's own picture (`image.showLabel`). */
export const lightOf = (m: Extract<MediaStep, { kind: 'label' }>): Action => ({ name: 'image.showLabel', input: { anchor: { block: m.block, part: m.label } } });
/** Rx plays the part in the note's own video (`media.playRange`). */
export const playOf = (m: Extract<MediaStep, { kind: 'clip' }>): Action => ({ name: 'media.playRange', input: { anchor: { block: m.block, ...(m.chapter ? { part: m.chapter } : {}) }, from: m.from, to: m.to } });
/** What an answer's media step needs the note to allow, to be shown at all. */
export const mediaAction = (m: MediaStep): Action => (m.kind === 'label' ? lightOf(m) : playOf(m));
/**
 * What shows the step Rx is on: a mark or a label is brought into view; a part of a video plays in place when the
 * doctor took the step, and is only brought into view when Rx took it by itself (Rx never starts sound unasked).
 * `playing`: the doctor has started this part from the answer and it plays now, so it is brought into view and not
 * started again from its beginning.
 */
export function stepAction(s: Show, playing = false): Action | null {
  const m = markAt(s);
  if (m) return openOf(m);
  if (!onMedia(s)) return null;
  const media = s.media!;
  if (media.kind === 'label') return { name: 'reader.open', input: { anchor: { block: media.block, part: media.label } } };
  return s.auto || playing ? { name: 'reader.open', input: { anchor: { block: media.block } } } : playOf(media);
}
/** Rx in the turn `turn`; `auto`: by itself, not on the doctor's tap. */
export const byRx = (turn: string, auto = false): ActionOrigin => ({ by: 'rx', turn, ...(auto ? { auto: true } : {}) });
