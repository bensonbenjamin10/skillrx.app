import { READER_ASIDES, useReaderLayout } from '@skillrx/ui';
import { Platform, StyleSheet } from 'react-native';
import { NoteToast, type NoteToastLine } from './NoteToast';
import { focusNoteIfLost } from './rx/domSelection';

/** The web: when a line goes with the keyboard in it, the keyboard goes back to the note. */
const TO_NOTE = Platform.OS === 'web' ? focusNoteIfLost : undefined;

/** The toast's edge from the screen's on a phone (board KeepSomePhone). */
const PHONE_SIDE = 16;

interface Props {
  line: NoteToastLine | null;
  /** It timed out. */
  onDone: () => void;
  /** Rx's strip is a card in the reading column (a tablet, the web): this is as wide as that card. On a phone it is the screen less 16 a side. */
  column: boolean;
  /** Rx's strip is under it with 8 px of clear space of its own: this sits that much lower, 12 px above the strip. */
  lift: boolean;
}

/**
 * A toast in the reader's pill slot, over the foot of the note: as wide as Rx's strip at every size, so it hides whole
 * lines and never part of one. In the slot at all times (`NoteToast`), so a screen reader hears a line as it is written.
 */
export function FootToast({ line, onDone, column, lift }: Props) {
  const { contentWidth, markLane } = useReaderLayout();
  const width = column ? { width: Math.min(contentWidth, READER_ASIDES.rxDock), maxWidth: '100%' as const } : { alignSelf: 'stretch' as const, marginLeft: PHONE_SIDE - markLane, marginRight: PHONE_SIDE };
  return <NoteToast line={line} onDone={onDone} onLostKeys={TO_NOTE} style={[styles.above, width, lift && styles.lift]} />;
}

const styles = StyleSheet.create({
  above: { marginTop: 8 },
  lift: { marginBottom: -8 },
});
