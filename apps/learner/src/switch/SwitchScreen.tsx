import type { SwitchBody } from '@skillrx/contracts';
import { openNotes } from '@skillrx/tokens';
import { useEffect, useState } from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import { setArrived, setLanded } from '../open/scene/moods';
import { NotesScene } from '../open/scene/NotesScene';
import { ChangeGoal, type GoalList } from './ChangeGoal';

interface Props {
  open: boolean;
  onClose: () => void;
  /** The switch was saved: Today re-plans. */
  onSwitched: () => void;
  /** A change already made as it opens: her answers from the opening (ADR-0034 §4, "Use my new answers"). */
  initial?: SwitchBody;
}

/**
 * Spine step 14, "Change my goal" (ADR-0042 point 6): a screen of its own in the opening's look, over the page that
 * asked for it, so ← returns to that page as she left it.
 */
export function SwitchScreen({ open, onClose, onSwitched, initial }: Props) {
  const [list, setList] = useState<GoalList>(null);
  useEffect(() => {
    if (!open) return;
    setList(null);
    // No splash plays here: the notes and what Rx says are up at once.
    setArrived();
    setLanded();
  }, [open]);
  return (
    // Android's Back and Escape leave an open list first.
    <Modal visible={open} animationType="fade" onRequestClose={() => (list ? setList(null) : onClose())} statusBarTranslucent navigationBarTranslucent>
      <View style={styles.fill} accessibilityViewIsModal>
        <NotesScene />
        {open ? <ChangeGoal initial={initial} list={list} onList={setList} onClose={onClose} onSwitched={onSwitched} /> : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1, overflow: 'hidden', backgroundColor: openNotes.night[1] } });
