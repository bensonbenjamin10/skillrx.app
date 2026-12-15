import { space } from '@skillrx/tokens';
import { useReaderLayout } from '@skillrx/ui';
import { useCallback, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react';
import { BackHandler, Platform, StyleSheet, View } from 'react-native';
import { NoteToast, type NoteToastLine } from '../../NoteToast';
import { EMPTY_PLAN } from '../plan';
import { usePenSaving } from '../save/usePenSaving';
import { PEN_ON } from '../flag';
import type { NoteInkSource } from '../useNoteInk';
import { LiveInk } from './LiveInk';
import { createPenLive } from './live';
import { erasedWords, PEN_START, penMode } from './mode';
import { PenArea } from './PenArea';
import { PenBar } from './PenBar';
import { createPenStore, createSignal } from './store';
import type { PenWiring } from './wiring';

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
}

/** What the reader places: her ink with the pen's strokes, the bar (over the column, or docked under it on a phone), the live line, the pen's surface, and the Aa menu's row. */
export interface ReaderPen {
  source: NoteInkSource | null;
  pill: ReactNode;
  /** A phone's bar, docked under the note: the reader stacks it over Listen's player or Rx's bar, never in place of them (M5). */
  foot: ReactNode;
  overlay: ReactNode;
  /** Round the whole of the note's scroll content (`ReaderScreen`'s `surface`): where the pen writes, margins too (H2). */
  surface?: (content: ReactNode) => ReactNode;
  /** "Draw with a finger" in the Aa menu; none where nothing can be written (the web, the pen off). */
  aa?: { on: boolean; onChange: (on: boolean) => void };
}

const EMPTY: ReadonlySet<string> = new Set();
const noop = () => {};

/**
 * The pen in the reader (R1-167; boards PenTablet, PenPortrait, PenPhone, PenStates). The tools open when a pen first
 * touches the note, or with the Aa menu's "Draw with a finger", and close with Done or Android's Back. Each stroke she
 * lifts and each eraser sweep is a change in the note's `PenStore` (Undo and Redo step through them), drawn with her
 * saved ink at once. The strokes are read where the ink is drawn (`usePenLines`) and by the bar (`PenBar`), so a stroke
 * does not redraw the reader (M2): the reader redraws only when the tools change. Saving them is part 3 (R1-168,
 * `save/usePenSaving`): the store's changes go to the ink queue. The apps only: the web writes nothing.
 */
function useReaderPenOn({ slug, version, blocks, ink, say }: Args): ReaderPen {
  const [mode, act] = useReducer(penMode, PEN_START);
  const [raw] = useState(createPenStore);
  // Saving (R1-168): every change goes to the ink queue; the store the pen uses adds no stroke while the note is full.
  const saving = usePenSaving(raw, slug, mode.open, ink?.penSent);
  const { store, refused } = saving;
  const [live] = useState(createPenLive);
  const [hiding] = useState(() => createSignal(EMPTY));
  const [over] = useState(() => ({ current: EMPTY_PLAN.over }));
  const layout = useReaderLayout();
  // A phone's reader (no Contents button: a phone, also on its side) docks the bar under the note and writes `phone`.
  const phone = layout.contents === 'none';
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
  const erased = useCallback(
    (n: number, id: string) => {
      toastFor.current = id;
      say({ kind: 'toast', text: erasedWords(n), action: { label: 'Undo', onPress: () => (store.get().done[store.get().done.length - 1] === id ? store.undo() : say(null)) } });
    },
    [say, store],
  );
  // Android's Back puts the pen away first (UX exit guards); the note is left with the next Back.
  useEffect(() => {
    if (!mode.open) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => (act({ kind: 'done' }), true));
    return () => sub.remove();
  }, [mode.open]);
  const origins = ink?.origins;
  const wiring = useMemo<PenWiring | null>(
    () => (origins ? { mode, act, store, live, hiding, refused, erased, topic: slug, version, blocks, device: phone ? 'phone' : 'tablet', origins, over } : null),
    [mode, store, live, hiding, refused, erased, slug, version, blocks, phone, origins, over],
  );
  const source = useMemo(() => (ink && wiring ? { ...ink, pen: wiring } : ink), [ink, wiring]);
  const bar = mode.open ? <PenBar mode={mode} act={act} store={store} compact={phone} /> : null;
  // Saving's line (board PenStates) with the bar, and alone once the tools are closed: offline, it says her ink is kept.
  const said = saving.line ? <NoteToast line={saving.line} onDone={noop} /> : null;
  const top = bar || said ? (
    <View style={styles.stack}>
      {bar}
      {said}
    </View>
  ) : null;
  const onFinger = useCallback((on: boolean) => act({ kind: 'finger', on }), []);
  const surface = useCallback((content: ReactNode) => (wiring ? <PenArea pen={wiring}>{content}</PenArea> : content), [wiring]);
  return {
    source,
    pill: top && !phone ? (
      <View pointerEvents="box-none" style={styles.top}>
        <View pointerEvents="box-none" style={{ width: layout.contentWidth }}>{top}</View>
      </View>
    ) : null,
    foot: top && phone ? top : null,
    overlay: <LiveInk live={live} mode={mode} />,
    surface,
    aa: { on: mode.finger, onChange: onFinger },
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

const useReaderPenOff = ({ ink }: Args): ReaderPen => ({ source: ink, pill: null, foot: null, overlay: null });

/** The pen in the reader: the apps with the pen on; elsewhere her ink as loaded, and nothing more. */
export const useReaderPen: (args: Args) => ReaderPen = PEN_ON && Platform.OS !== 'web' ? useReaderPenOn : useReaderPenOff;

const styles = StyleSheet.create({
  // Over the top of the column, in the pill's layer (which covers the note's view and takes no touch but its own).
  top: { position: 'absolute', top: 10, left: 0, right: 0, alignItems: 'center' },
  stack: { gap: space.sm },
});
