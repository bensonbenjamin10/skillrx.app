import { openNotes } from '@skillrx/tokens';
import { StatusBar } from 'expo-status-bar';
import { Modal, StyleSheet, View } from 'react-native';
import { useHistoryCloses } from '../../nav/useHistoryCloses';
import { OpenFrame } from '../../open/OpenFrame';
import { NotesScene } from '../../open/scene/NotesScene';
import type { ReactNode } from 'react';

interface Props {
  name: string;
  open: boolean;
  onClose: () => void;
  /** The list (a PickerPanel with `backHeld`). `leave` closes it, then goes where a row leads. */
  children: (leave: (go: () => void) => void) => ReactNode;
}

const MOOD = { dawn: 0.35, pace: 0.8 } as const;

/** One of Me's full lists, over the page in the opening's look (ADR-0042 point 5), so ← returns to Me as she left it. */
export function ListOver({ name, open, onClose, children }: Props) {
  const onceClosed = useHistoryCloses(open, onClose);
  const leave = (go: () => void) => {
    onClose();
    onceClosed(go);
  };
  return (
    <Modal visible={open} animationType="fade" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent supportedOrientations={['portrait', 'landscape']} {...({ 'aria-label': name } as object)}>
      <View style={styles.fill} accessibilityViewIsModal accessibilityLabel={name}>
        {open ? <StatusBar style="light" /> : null}
        <NotesScene />
        <OpenFrame held mood={MOOD} over={children(leave)}>{null}</OpenFrame>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1, overflow: 'hidden', backgroundColor: openNotes.night[1] } });
