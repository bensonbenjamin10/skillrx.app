import { space } from '@skillrx/tokens';
import { useReaderLayout } from '@skillrx/ui';
import { useCallback, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react';
import { BackHandler, Platform, StyleSheet, View } from 'react-native';
import { NoteToast, type NoteToastLine } from '../../NoteToast';
import { MARGIN_HINT, marginsToWrite } from '../margin';
import { EMPTY_PLAN } from '../plan';
import { createRegistry, type InkOrigin } from '../registry';
import type { LassoHooks } from '../lasso/control';
import { useLasso } from '../lasso/useLasso';
import { usePenSaving } from '../save/usePenSaving';
import { PEN_ON } from '../flag';
import type { NoteInkSource } from '../useNoteInk';
import { LiveInk } from './LiveInk';
import { createPenLive } from './live';
import { loadPenSeen, savePenSeen } from '../../prefs';
import { erasedWords, fingerLine, fingerOffSaid, opensTools, PEN_START, penMode, roomAbovePen, type PenAct } from './mode';
import { shownAfter } from './showInk';
import { PenArea } from './PenArea';
import { PenBar } from './PenBar';
import { PenDock } from './PenDock';
import { createPenStore, createSignal } from './store';
import type { MarginWriting, PenWiring } from './wiring';

interface Args {
  slug: string;
  /** The note version on screen: every change names it. */
  version: number;
  /** The blocks shown, in order. */
  blocks: PenWiring['blocks'];
  /** Her saved ink (R1-166); null with the pen off. */
  ink: NoteInkSource | null;
  /** The reader's line over the foot of the note: "3 strokes erased." with Undo. */
  say: (line: NoteToastLine | null) => void;
  /** Ask Rx, the note's selection and her highlights, for the lasso's pill (R1-169). Absent: the lasso acts on ink only. */
  lasso?: LassoHooks;
}

/** What the reader places: her ink with the pen's strokes, the bar (over the column, or docked under it on a phone), the live line, the pen's surface, and the Aa menu's row. */
export interface ReaderPen {
  source: NoteInkSource | null;
  pill: ReactNode;
  /** A tablet's bar, docked at the top of the note's view (`ReaderScreen`'s `top`): it covers nothing of the note. */
  top: ReactNode;
  /** `ReaderScreen`'s `topRoom`: how much of the note's view may go under the bar as it docks (review H1). */
  topRoom?: () => number;
  /** A phone's bar, docked under the note: the reader stacks it over Listen's player or Rx's bar, never in place of them (M5). */
  foot: ReactNode;
  overlay: ReactNode;
  /** Round the whole of the note's scroll content (`ReaderScreen`'s `surface`): where the pen writes, margins too (H2). */
  surface?: (content: ReactNode) => ReactNode;
  /** "Draw with a finger" in the Aa menu; none where nothing can be written (the web, the pen off). */
  aa?: { on: boolean; onChange: (on: boolean) => void; sub?: string };
  /** The note scrolled, or its view changed height (`ReaderScreen`'s `onScroll`, `onViewHeight`): the margins' rules follow (H1). */
  scrolled?: (at: { y?: number; height?: number }) => void;
}

const EMPTY: ReadonlySet<string> = new Set();
const NO_ORIGINS = createRegistry<InkOrigin>();
const noop = () => {};
/** "Draw with a finger is off" has been said this session (review L1): once is enough. */
let fingerOffTold = false;

/**
 * The pen in the reader (R1-167; boards PenTablet, PenPortrait, PenPhone, PenStates). The tools open when a pen first
 * touches the note, or with the Aa menu's "Draw with a finger", and close with Done or Android's Back. Each stroke she
 * lifts and each eraser sweep is a change in the note's `PenStore` (Undo and Redo step through them), drawn with her
 * saved ink at once. The strokes are read where the ink is drawn (`usePenLines`) and by the bar (`PenBar`), so a stroke
 * does not redraw the reader (M2): the reader redraws only when the tools change. Saving them is part 3 (R1-168,
 * `save/usePenSaving`): the store's changes go to the ink queue. The apps only: the web writes nothing.
 */
function useReaderPenOn({ slug, version, blocks, ink, say, lasso: hooks }: Args): ReaderPen {
  const [mode, dispatch] = useReducer(penMode, PEN_START);
  const modeNow = useRef(mode);
  modeNow.current = mode;
  const [raw] = useState(createPenStore);
  // Saving (R1-168): every change goes to the ink queue; the store the pen uses adds no stroke while the note is full.
  const saving = usePenSaving(raw, slug, mode.open, ink?.penSent);
  const { store, refused } = saving;
  const [live] = useState(createPenLive);
  const [hiding] = useState(() => createSignal(EMPTY));
  const [over] = useState(() => ({ current: EMPTY_PLAN.over }));
  const [inPlace] = useState(() => ({ current: EMPTY_PLAN.margin }));
  const [writing] = useState(() => createSignal<MarginWriting | null>(null));
  const [scroll] = useState(() => createSignal({ y: 0, height: 0 }));
  const [tabAt] = useState<NonNullable<PenWiring['margin']>['tabAt']>(() => ({ current: null }));
  const scrolled = useCallback((at: { y?: number; height?: number }) => {
    const was = scroll.get();
    scroll.set({ y: at.y ?? was.y, height: at.height ?? was.height });
  }, [scroll]);
  // As the tools open, how much of the note's view may go under the bar as it docks (review H1): the room above her pen
  // when a pen on the note opened them, none when a button did (the note is pushed down).
  const room = useRef(0);
  const act = useCallback(
    (a: PenAct) => {
      if (opensTools(modeNow.current, a)) room.current = roomAbovePen(a.kind === 'penTouched' ? a.at : undefined, scroll.get().y);
      dispatch(a);
    },
    [scroll],
  );
  const topRoom = useCallback(() => room.current, []);
  const layout = useReaderLayout();
  // A phone's reader (Contents is a sheet: a phone, also on its side) docks the bar under the note and writes `phone`.
  const phone = layout.contents === 'sheet';
  // "3 strokes erased." stays only while its Undo would undo it: a new stroke, Undo or Redo takes it away (L5).
  const toastFor = useRef<string | null>(null);
  useEffect(
    () =>
      store.subscribe(() => {
        const id = toastFor.current;
        const done = store.get().done;
        if (id && done[done.length - 1] !== id) {
          toastFor.current = null;
          say(null);
        }
      }),
    [store, say],
  );
  const undoable = useCallback(
    (text: string, id: string) => {
      toastFor.current = id;
      say({ kind: 'toast', text, action: { label: 'Undo', onPress: () => (store.get().done[store.get().done.length - 1] === id ? store.undo() : say(null)) } });
    },
    [say, store],
  );
  const erased = useCallback((n: number, id: string) => undoable(erasedWords(n), id), [undoable]);
  // Board PenTouch (R1-173): once a pen is used on a tablet, "Draw with a finger" turns off, and the Aa row says why.
  const [penSeen, setPenSeen] = useState(false);
  const seen = useRef(false);
  useEffect(() => {
    let live = true;
    void loadPenSeen().then((was) => {
      if (!live || !was) return;
      seen.current = true;
      setPenSeen(true);
    });
    return () => void (live = false);
  }, []);
  const penUsed = useCallback(() => {
    if (phone) return;
    // The switch turning off is said, once a session, on the reader's line (which a screen reader hears too): review L1.
    const said = fingerOffTold ? null : fingerOffSaid(modeNow.current);
    if (said) {
      fingerOffTold = true;
      say({ kind: 'toast', text: said });
    }
    act({ kind: 'penUsed' });
    if (seen.current) return;
    seen.current = true;
    setPenSeen(true);
    void savePenSeen();
  }, [phone, say, act]);
  // Android's Back puts the pen away first (UX exit guards); the note is left with the next Back.
  useEffect(() => {
    if (!mode.open) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => (act({ kind: 'done' }), true));
    return () => sub.remove();
  }, [mode.open, act]);
  // "Show my ink" (R1-170): only a pen touching the note (`PenSurface`'s `draw`) or "Draw with a finger" turned on shows
  // her ink again, never the tools being open, so she can hide it with them open (review H1; `showInk.ts`).
  const inkOff = !!ink?.off;
  const showInk = ink?.show;
  const origins = ink?.origins;
  const rows = ink?.rows;
  // Margin notes (R1-174): written on a tablet only; the eraser and the lasso meet those standing in place.
  const margin = useMemo(() => (rows && !phone ? { rows, inPlace, writing, scroll, tabAt } : undefined), [rows, phone, inPlace, writing, scroll, tabAt]);
  // The lasso (R1-169): "3 strokes and a ring deleted." takes the same line and Undo as the eraser's.
  const lasso = useLasso({ mode, store, topic: slug, version, blocks, origins: origins ?? NO_ORIGINS, over, margin, say: undoable, settled: saving.settled, hooks });
  const wiring = useMemo<PenWiring | null>(
    () => (origins ? { mode, act, store, live, hiding, refused, erased, undoable, topic: slug, version, blocks, device: phone ? 'phone' : 'tablet', origins, over, margin, inkOff, showInk, lasso: lasso.wiring, penUsed } : null),
    [mode, store, live, hiding, refused, erased, undoable, slug, version, blocks, phone, origins, over, margin, inkOff, showInk, lasso.wiring, penUsed],
  );
  const source = useMemo(() => (ink && wiring ? { ...ink, pen: wiring, say } : ink && { ...ink, say }), [ink, wiring, say]);
  const bar = mode.open ? <PenBar mode={mode} act={act} store={store} compact={phone} /> : null;
  // Saving's line (board PenStates) with the bar, and alone once the tools are closed: offline, it says her ink is kept.
  const said = saving.line ? <NoteToast line={saving.line} onDone={noop} /> : null;
  // A phone docks both under the note; a tablet docks the bar over the note's view and floats the line at its top.
  const under = bar || said ? (
    <View style={styles.stack}>
      {bar}
      {said}
    </View>
  ) : null;
  const onFinger = useCallback(
    (on: boolean) => {
      act({ kind: 'finger', on });
      if (inkOff && shownAfter(false, { kind: 'finger', on })) showInk?.(true);
    },
    [inkOff, showInk, act],
  );
  const surface = useCallback((content: ReactNode) => (wiring ? <PenArea pen={wiring}>{content}</PenArea> : content), [wiring]);
  return {
    source,
    pill: (
      <>
        {lasso.pill}
        {said && !phone ? (
          <View pointerEvents="box-none" style={styles.top}>
            <View pointerEvents="box-none" style={{ width: layout.contentWidth }}>{said}</View>
          </View>
        ) : null}
      </>
    ),
    // The hint promises margins only where there is one to write in (review L12: not in a narrow split window).
    top: bar && !phone ? <PenDock live={live} width={layout.contentWidth} hint={marginsToWrite({ left: layout.marginLeft, right: layout.marginRight }, layout.contentWidth) ? MARGIN_HINT : undefined}>{bar}</PenDock> : null,
    topRoom,
    foot: under && phone ? under : null,
    overlay: <LiveInk live={live} mode={mode} />,
    surface,
    aa: { on: mode.finger, onChange: onFinger, sub: fingerLine({ tablet: !phone, penSeen, on: mode.finger }) },
    scrolled,
  };
}

/**
 * What docks under the note on a phone: the pen's bar stacked over Listen's player or Rx's bar, never in their place, so
 * the voice can still be paused and the conversation is still there while she writes (review M5).
 */
export const stackFoot = (pen: ReactNode, other: ReactNode): ReactNode =>
  pen && other ? (
    <>
      {pen}
      {other}
    </>
  ) : (pen ?? other ?? null);

/** The pen off (the web, or the switch off): her ink as loaded, with the reader's line for a margin note's Delete (R1-177). */
function useReaderPenOff({ ink, say }: Args): ReaderPen {
  const source = useMemo(() => ink && { ...ink, say }, [ink, say]);
  return { source, pill: null, top: null, foot: null, overlay: null };
}

/** The pen in the reader: the apps with the pen on; elsewhere her ink as loaded, and nothing more. */
export const useReaderPen: (args: Args) => ReaderPen = PEN_ON && Platform.OS !== 'web' ? useReaderPenOn : useReaderPenOff;

const styles = StyleSheet.create({
  // Saving's line over the top of the column, in the pill's layer (which covers the note's view and takes no touch but its own).
  top: { position: 'absolute', top: 10, left: 0, right: 0, alignItems: 'center' },
  stack: { gap: space.sm },
});
