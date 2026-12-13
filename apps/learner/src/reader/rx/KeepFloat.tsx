import { READER_ASIDES, useReaderLayout } from '@skillrx/ui';
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { NoteToast, type NoteToastLine } from '../NoteToast';
import type { KeepFloating } from './useKeep';

/** The toast's edge from the screen's on a phone (board KeepSomePhone). */
const PHONE_SIDE = 16;

interface Props {
  floating: KeepFloating | null;
  /** It timed out, or its action was used. */
  onDone: () => void;
  /** `byKeys`: pressed from the keyboard (the web). */
  onUndo: (undo: NonNullable<KeepFloating['undo']>, byKeys: boolean) => void;
  /** Rx's strip is a card in the reading column (a tablet, the web): this is as wide as that card. On a phone it is the screen less 16 a side. */
  column: boolean;
  /** Rx's strip is under it with 8 px of clear space of its own: this sits that much lower, 12 px above the strip. */
  lift: boolean;
}

/**
 * What floats over the foot of the note after "Keep them" (boards KeepSomePhone, KeepStatesAnswers, KeepStatesFaults):
 * the dark toast that counts what was kept, with Undo for about 6 seconds; or, where Rx's strip is gone and cannot
 * carry the line, the amber strip ("Not kept…", "Not undone…"). As wide as Rx's strip at every size, so it hides
 * whole lines and never part of one. It goes by itself, except "Not undone", which stays until Undo works or the
 * doctor leaves the note. After a keep asked from the keyboard (the web) the keyboard is put on Undo, which is far
 * from the strip in the page's order. It is in the reader's pill slot at all times (`NoteToast`).
 */
export function KeepFloat({ floating, onDone, onUndo, column, lift }: Props) {
  const { contentWidth, markLane } = useReaderLayout();
  const line = useMemo<NoteToastLine | null>(() => {
    if (!floating) return null;
    const undo = floating.undo;
    const action = undo ? { label: 'Undo', onPress: (byKeys: boolean) => onUndo(undo, byKeys) } : undefined;
    return floating.kind === 'amber' ? { kind: 'amber', lead: floating.lead, text: floating.text, action, stays: floating.stays } : { kind: 'toast', text: floating.text, action, keys: floating.keys };
  }, [floating, onUndo]);
  const width = column ? { width: Math.min(contentWidth, READER_ASIDES.rxDock), maxWidth: '100%' as const } : { alignSelf: 'stretch' as const, marginLeft: PHONE_SIDE - markLane, marginRight: PHONE_SIDE };
  return <NoteToast line={line} onDone={onDone} style={[styles.above, width, lift && styles.lift]} />;
}

const styles = StyleSheet.create({
  above: { marginTop: 8 },
  lift: { marginBottom: -8 },
});
