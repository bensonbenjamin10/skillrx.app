import type { SwitchBody } from '@skillrx/contracts';
import { openNotes } from '@skillrx/tokens';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import { useHistoryCloses } from '../nav/useHistoryCloses';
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

const NAME = 'Change my goal';

/**
 * Spine step 14, "Change my goal" (ADR-0042 point 8): a screen of its own in the opening's look, over the page that
 * asked for it, so ← returns to that page as she left it.
 */
export function SwitchScreen({ open, onClose, onSwitched, initial }: Props) {
  const [list, setList] = useState<GoalList>(null);
  // Each opening starts afresh; what it showed stays drawn while it fades away.
  const [visit, setVisit] = useState(0);
  const [was, setWas] = useState(open);
  if (open !== was) {
    setWas(open);
    if (open) {
      setVisit(visit + 1);
      setList(null);
    }
  }
  const saving = useRef(false);
  useEffect(() => {
    if (!open) return;
    // No splash plays here: the notes and what Rx says are up at once.
    setArrived();
    setLanded();
  }, [open]);
  // Android's Back, Escape and the browser's Back leave an open list first; a save under way is waited for, or its
  // failure would never be seen.
  const leave = () => {
    if (list) setList(null);
    else if (!saving.current) onClose();
  };
  const onceClosed = useHistoryCloses(open, () => (saving.current ? false : onClose()));
  return (
    <Modal visible={open} animationType="fade" onRequestClose={leave} statusBarTranslucent navigationBarTranslucent supportedOrientations={['portrait', 'landscape']} {...({ 'aria-label': NAME } as object)}>
      <View style={styles.fill} accessibilityViewIsModal accessibilityLabel={NAME}>
        {open ? <StatusBar style="light" /> : null}
        <NotesScene />
        <ChangeGoal key={visit} initial={initial} list={list} onList={setList} onSaving={(on) => (saving.current = on)} onClose={onClose} onSwitched={() => onceClosed(onSwitched)} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1, overflow: 'hidden', backgroundColor: openNotes.night[1] } });
