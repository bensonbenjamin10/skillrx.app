import { useReaderLayout } from '@skillrx/ui';
import { useCallback, useMemo, useReducer, useState, useSyncExternalStore, type ReactNode } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import type { NoteToastLine } from '../../NoteToast';
import { PEN_ON } from '../flag';
import type { NoteInkSource } from '../useNoteInk';
import { LiveInk } from './LiveInk';
import { createPenLive } from './live';
import { erasedWords, PEN_START, penMode } from './mode';
import { PenToolbar } from './PenToolbar';
import { shownLines } from './steps';
import { createPenStore } from './store';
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

/** What the reader places: her ink with the pen's strokes, the bar (over the column, or docked under it on a phone), the live line, and the Aa menu's row. */
export interface ReaderPen {
  source: NoteInkSource | null;
  pill: ReactNode;
  foot: ReactNode;
  overlay: ReactNode;
  /** "Draw with a finger" in the Aa menu; none where nothing can be written (the web, the pen off). */
  aa?: { on: boolean; onChange: (on: boolean) => void };
}

const EMPTY: ReadonlySet<string> = new Set();

/**
 * The pen in the reader (R1-167; boards PenTablet, PenPortrait, PenPhone, PenStates). The tools open when a pen first
 * touches the note, or with the Aa menu's "Draw with a finger", and close with Done. Each stroke she lifts and each
 * eraser sweep is a change in the note's `PenStore` (Undo and Redo step through them), drawn with her saved ink at once.
 * Saving them is part 3 (R1-168), which plugs into the store. The apps only: the web writes nothing.
 */
function useReaderPenOn({ slug, version, blocks, ink, say }: Args): ReaderPen {
  const [mode, act] = useReducer(penMode, PEN_START);
  const [store] = useState(createPenStore);
  const [live] = useState(createPenLive);
  const steps = useSyncExternalStore(store.subscribe, store.get);
  const [hiding, setHiding] = useState(EMPTY);
  const hide = useCallback((ids: ReadonlySet<string>) => setHiding(ids.size ? ids : EMPTY), []);
  const layout = useReaderLayout();
  // A phone's reader (no Contents button: a phone, also on its side) docks the bar under the note and writes `phone`.
  const phone = layout.contents === 'none';
  const erased = useCallback(
    (n: number, id: string) =>
      say({
        kind: 'toast',
        text: erasedWords(n),
        action: {
          label: 'Undo',
          onPress: () => {
            if (store.get().done[store.get().done.length - 1] === id) store.undo();
            say(null);
          },
        },
      }),
    [say, store],
  );
  const wiring = useMemo<PenWiring>(() => ({ mode, act, store, live, hide, erased, topic: slug, version, blocks, device: phone ? 'phone' : 'tablet' }), [mode, store, live, hide, erased, slug, version, blocks, phone]);
  const saved = ink?.lines ?? null;
  const lines = useMemo(() => shownLines(saved, steps, hiding), [saved, steps, hiding]);
  const source = useMemo(() => (ink ? { ...ink, lines, pen: wiring } : null), [ink, lines, wiring]);
  const bar = mode.open ? <PenToolbar mode={mode} act={act} canUndo={steps.done.length > 0} canRedo={steps.undone.length > 0} onUndo={store.undo} onRedo={store.redo} compact={phone} /> : null;
  const onFinger = useCallback((on: boolean) => act({ kind: 'finger', on }), []);
  return {
    source,
    pill: bar && !phone ? (
      <View pointerEvents="box-none" style={styles.top}>
        <View style={{ width: layout.contentWidth }}>{bar}</View>
      </View>
    ) : null,
    foot: bar && phone ? bar : null,
    overlay: <LiveInk live={live} mode={mode} />,
    aa: { on: mode.finger, onChange: onFinger },
  };
}

const useReaderPenOff = ({ ink }: Args): ReaderPen => ({ source: ink, pill: null, foot: null, overlay: null });

/** The pen in the reader: the apps with the pen on; elsewhere her ink as loaded, and nothing more. */
export const useReaderPen: (args: Args) => ReaderPen = PEN_ON && Platform.OS !== 'web' ? useReaderPenOn : useReaderPenOff;

const styles = StyleSheet.create({
  // Over the top of the column, in the pill's layer (which covers the note's view and takes no touch but its own).
  top: { position: 'absolute', top: 10, left: 0, right: 0, alignItems: 'center' },
});
