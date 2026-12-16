import { createContext, useContext, useMemo, useSyncExternalStore } from 'react';
import { Platform, type GestureResponderEvent, type TextProps } from 'react-native';
import type { LitLabel, OverlayMark } from '../../actions/surface';
import type { Measure } from '../useReaderActions';
import { anchorKey, pickedFrom, type PartAnchor } from './anchor';
import { keptOn, type KeptMarks } from './kept';
import { marksOn, ringsOn, type PartMark, type RingMark } from './noteMarks';
import { createSelectionStore, selectedOn, type SelectionStore } from './selectionStore';

/** Selecting in the note for Ask Rx: where the selection is kept, the part Ask Rx is open on, and the tint both wear. */
export interface RxSelect {
  store: SelectionStore;
  /** `anchorKey` of the part the open conversation is about: it stays tinted, so the doctor sees what Rx was asked about. */
  asked: string | null;
  tint: string;
  /** Rx's marks on words of the note (the overlay), and the number of the one that is lit; null: every one is. */
  marks: readonly OverlayMark[];
  lit: number | null;
  /** Rx's marks on whole things (a table row, a table, a list, a picture, a box): each gets a ring (`splitMarks`). */
  rings: readonly OverlayMark[];
  /** The labels Rx has lit on the note's pictures. */
  labels: readonly LitLabel[];
  /** The doctor's own highlights in this note (`keptOf`): drawn in yellow, under Rx's marks while Rx shows. */
  kept: KeptMarks;
  /** The part of a video of the note that Rx's answer points at, while Rx is showing it: its player offers that part. */
  clip: RxClipCue | null;
  /** A mark's number in the note was tapped: Rx shows that step. */
  onMark: (n: number) => void;
  /** A mark says where it is on screen while it is drawn (`markKey`), so the reader can scroll to it. */
  place: (key: string, measure: Measure | null) => void;
}

/** A part of a video, in seconds, as Rx's answer names it. */
export interface RxClipCue {
  block: string;
  /** The chapter it is, when it is one. */
  chapter: string | null;
  from: number;
  to: number;
  /** The doctor plays the part from the video itself: it plays as Rx's action (`media.playRange`), as from the answer. */
  onPlay: () => void;
}

/** Set by the reader round the note. Outside it (a recall card, an explanation) text is not selectable for Ask Rx. */
export const RxSelectContext = createContext<RxSelect | null>(null);

/** Marks the note's column on the web: none of its text is copied or dragged out (`domSelection.ts`). */
export const NOTE_MARK: object | null = Platform.OS === 'web' ? { dataSet: { rxnote: '1' } } : null;

const NONE = createSelectionStore();
const WEB = Platform.OS === 'web';
/** How far above and below the finger the selection is taken to reach, so the bar clears it. */
const FINGER = 28;

/**
 * What makes a text a part Ask Rx can be asked about (`anchor`, with its stored `text`). On the web: the marks the
 * browser's selection is read by (`domSelection.ts`). In the apps: a long press selects the whole part, which is
 * tinted while it is selected (a word range, from the pen's lasso, is tinted by `useSelectedWords`). Everywhere the part Ask Rx is open on is
 * tinted. Null outside a note: spread it on the `Text` that holds exactly the part's runs.
 */
export function useAnchorProps(anchor: PartAnchor | undefined, text: string): TextProps | null {
  const c = useContext(RxSelectContext);
  const selected = useSelectedOn(anchor) === 'all';
  const store = c?.store ?? NONE;
  const key = anchor ? anchorKey(anchor) : '';
  if (!anchor || !c) return null;
  const style = selected || c.asked === key ? { backgroundColor: c.tint } : undefined;
  if (WEB) return { dataSet: { rxb: anchor.block, rxp: anchor.part ?? '', rxc: anchor.cell === undefined ? '' : String(anchor.cell) }, style } as TextProps;
  return {
    suppressHighlighting: true,
    onLongPress: (e: GestureResponderEvent) => {
      const picked = pickedFrom(anchor, text);
      const { pageX, pageY } = e.nativeEvent;
      if (picked) store.set({ picked, at: { x: pageX, top: pageY - FINGER, bottom: pageY + FINGER } });
    },
    style,
  };
}

function useSelectedOn(anchor: PartAnchor | undefined): string {
  const c = useContext(RxSelectContext);
  const store = c?.store ?? NONE;
  const key = anchor ? anchorKey(anchor) : '';
  return useSyncExternalStore(store.subscribe, () => (!WEB && anchor ? selectedOn(store.get(), key) : ''), () => '');
}

/**
 * The words of the part at `anchor` that are selected, when a range of it is (in the apps): the runs are tinted there
 * only, so what the doctor sees is what Highlight and Ask Rx act on (R1-169 review M1). Null for none, or the whole part
 * (`useAnchorProps` tints that).
 */
export function useSelectedWords(anchor: PartAnchor | undefined): { range: [number, number]; tint: string } | null {
  const on = useSelectedOn(anchor);
  const tint = useContext(RxSelectContext)?.tint;
  if (!tint || !on || on === 'all') return null;
  const [from, to] = on.split('-').map(Number) as [number, number];
  return { range: [from, to], tint };
}

const NO_MARKS: readonly PartMark[] = [];

/** Rx's marks that fall on the part at `anchor` (`marksOn`); none outside a note, or while nothing is marked. */
export function usePartMarks(anchor: PartAnchor | undefined): readonly PartMark[] {
  const c = useContext(RxSelectContext);
  const marks = c?.marks;
  const lit = c?.lit ?? null;
  const key = anchor ? anchorKey(anchor) : null;
  // By the anchor's name: callers build the anchor anew on every render.
  return useMemo(() => (anchor && marks && marks.length > 0 ? marksOn(anchor, marks, lit) : NO_MARKS), [key, marks, lit]);
}

const NO_RANGES: ReadonlyArray<[number, number] | null> = [];

/** The stretches of the part at `anchor` that the doctor has kept (`keptOn`); none outside a note. */
export function usePartKept(anchor: PartAnchor | undefined): ReadonlyArray<[number, number] | null> {
  const words = useContext(RxSelectContext)?.kept.words;
  const key = anchor ? anchorKey(anchor) : null;
  return useMemo(() => {
    const on = anchor && words && words.length > 0 ? keptOn(anchor, words) : NO_RANGES;
    return on.length > 0 ? on : NO_RANGES;
  }, [key, words]);
}

const NO_RINGS: readonly RingMark[] = [];

/**
 * Rx's marks on the whole of the block `block`, or of its row `part`, and the doctor's own tab where they have kept it
 * and Rx is not marking it (`ringsOn`); none outside a note, or while nothing is marked or kept.
 */
export function useRings(block: string, part?: string): readonly RingMark[] {
  const c = useContext(RxSelectContext);
  const rings = c?.rings;
  const kept = c?.kept.whole;
  const lit = c?.lit ?? null;
  return useMemo(() => {
    const on = (rings && rings.length > 0) || (kept && kept.length > 0) ? ringsOn({ block, part }, rings ?? [], lit, kept) : NO_RINGS;
    return on.length > 0 ? on : NO_RINGS;
  }, [block, part, rings, kept, lit]);
}

const NO_ROWS: ReadonlyMap<string, readonly RingMark[]> = new Map();

/** Whether Rx's ring is lit on this block now: round the block itself, or round one of its rows. */
export function useRingLit(block: string): boolean {
  const c = useContext(RxSelectContext);
  const lit = c?.lit ?? null;
  return lit !== null && !!c?.rings?.some((m) => m.anchor.block === block && m.n === lit);
}

/** The rows of the table `block` that Rx marked whole or the doctor has kept, each with its marks. */
export function useRowRings(block: string): ReadonlyMap<string, readonly RingMark[]> {
  const c = useContext(RxSelectContext);
  const rings = c?.rings;
  const kept = c?.kept.whole;
  const lit = c?.lit ?? null;
  return useMemo(() => {
    const rows = new Set([...(rings ?? []), ...(kept ?? [])].flatMap((m) => (m.anchor.block === block && m.anchor.part ? [m.anchor.part] : [])));
    return rows.size > 0 ? new Map([...rows].map((part) => [part, ringsOn({ block, part }, rings ?? [], lit, kept)])) : NO_ROWS;
  }, [block, rings, kept, lit]);
}

const NO_LABELS: ReadonlySet<string> = new Set();

/** The labels of the picture `blockId` that the doctor has kept. */
export function useKeptLabels(blockId: string): ReadonlySet<string> {
  const labels = useContext(RxSelectContext)?.kept.labels;
  return useMemo(() => {
    const mine = (labels ?? []).flatMap((k) => (k.anchor.block === blockId && k.anchor.part ? [k.anchor.part] : []));
    return mine.length > 0 ? new Set(mine) : NO_LABELS;
  }, [blockId, labels]);
}

/** The label of the picture `blockId` that Rx has lit; null when none is. */
export function useRxLabel(blockId: string): string | null {
  const labels = useContext(RxSelectContext)?.labels;
  return labels?.find((l) => l.block === blockId)?.label ?? null;
}

/** The part of the video `blockId` that Rx is showing; null when it is not this video, or Rx is showing nothing. */
export function useRxClip(blockId: string): RxClipCue | null {
  const clip = useContext(RxSelectContext)?.clip ?? null;
  return clip?.block === blockId ? clip : null;
}
