import { color, font, radius, space, touchTarget, type } from '@skillrx/tokens';
import { Button, useDialogLayout } from '@skillrx/ui';
import { useEffect, useRef, type ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StateView } from '../onboarding/StateView';
import { ChangeNote } from './ChangeNote';
import { GoalSection } from './GoalSection';
import { earlierLine, needsYear, shownGoal, withDate, withExam, withMinutes, withSpecialty, withStage } from './model';
import { StageChoices } from './StageChoices';
import { useSwitch } from './useSwitch';

interface Props {
  open: boolean;
  onClose: () => void;
  /** The switch was saved: Today re-plans. */
  onSwitched: () => void;
}

/**
 * Spine step 14, switch stage or goal (board "Switch"): a sheet over Today on phones, a centred dialog on tablet and
 * web (the layout seam). Every pick is previewed by the server and nothing is saved until "Re-plan my path"; Cancel,
 * the scrim or ✕ leave the goal, Today and the history as they were. Reading, cards and answers are never touched.
 */
export function SwitchSheet({ open, onClose, onSwitched }: Props) {
  const d = useDialogLayout();
  const { bottom } = useSafeAreaInsets();
  const s = useSwitch(open);
  const wide = d.kind === 'dialog';
  const data = s.load.state === 'ready' ? s.load.data : null;
  const changed = s.preview.state === 'ready' && s.preview.data.changed;
  const minutesOnly = s.preview.state === 'ready' && !s.preview.data.restarts;
  const scroll = useRef<{ scrollToEnd(o: { animated: boolean }): void } | null>(null);
  // A new preview lands under the goals: bring it into view, so the doctor sees what changes before confirming.
  useEffect(() => {
    if (changed) scroll.current?.scrollToEnd({ animated: true });
  }, [changed, s.preview]);

  const replan = async () => {
    if (await s.confirm()) {
      onClose();
      onSwitched();
    }
  };

  let body: ReactNode;
  if (!data) body = <StateView error={s.load.state === 'error' ? s.load.message : null} onRetry={s.retry} />;
  else {
    const { options, saved, earlier } = data;
    const p = s.patch;
    const shown = shownGoal(p, s.preview, s.lastGood, saved);
    const waitingYear = needsYear(options, p);
    body = (
      <>
        <StageChoices
          options={options}
          shown={shown}
          saved={saved}
          segment={p.segment ?? saved.segment}
          year={'residencyYear' in p ? (p.residencyYear ?? null) : saved.residencyYear}
          onStage={(seg, year, hasYear) => s.change(withStage(p, saved, seg, year, hasYear))}
        />
        <GoalSection
          options={options}
          shown={waitingYear ? null : shown}
          minutes={p.dailyMinutes ?? shown?.dailyMinutes ?? saved.dailyMinutes}
          onSpecialty={(id) => s.change(withSpecialty(p, id))}
          onExam={(id) => s.change(withExam(p, id))}
          onDate={(iso) => s.change(withDate(p, iso))}
          onMinutes={(m) => s.change(withMinutes(p, m))}
        />
        <ChangeNote saved={saved} preview={s.preview} needsYear={waitingYear} wide={wide} onRetry={s.retry} />
        {earlier ? <Text style={styles.earlier}>{earlierLine(options, earlier)}</Text> : null}
      </>
    );
  }

  return (
    <Modal visible={open} transparent animationType={wide ? 'fade' : 'slide'} onRequestClose={onClose}>
      <View style={[styles.backdrop, wide ? styles.center : styles.bottom]}>
        <Pressable accessibilityLabel="Cancel the switch" onPress={onClose} style={StyleSheet.absoluteFill} />
        <View
          accessibilityViewIsModal
          style={[wide ? styles.dialog : styles.sheet, { width: d.width, paddingHorizontal: d.gutter, paddingBottom: (wide ? 28 : 20) + (wide ? 0 : bottom) }]}
        >
          {wide ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Cancel" onPress={onClose} style={styles.close}>
              <Text style={styles.x}>✕</Text>
            </Pressable>
          ) : (
            <View style={styles.handleRow}>
              <View style={styles.handle} />
            </View>
          )}
          <ScrollView
            ref={(r) => {
              scroll.current = r;
            }}
            contentContainerStyle={styles.content} bounces={false} keyboardShouldPersistTaps="handled">
            <Text accessibilityRole="header" style={wide ? styles.titleWide : styles.title}>Where do you stand now?</Text>
            {body}
          </ScrollView>
          <View style={styles.footer}>
            {s.saveError ? <Text accessibilityRole="alert" style={styles.error}>{s.saveError}</Text> : null}
            <Button label={s.saving ? 'Saving…' : minutesOnly ? 'Save my daily time' : 'Re-plan my path'} onPress={() => void replan()} disabled={!changed || s.saving} />
            <Pressable accessibilityRole="button" onPress={onClose} style={styles.cancel}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: color.scrim },
  center: { alignItems: 'center', justifyContent: 'center', padding: space.xxl },
  bottom: { justifyContent: 'flex-end' },
  sheet: { backgroundColor: color.surface, borderTopLeftRadius: 22, borderTopRightRadius: 22, paddingTop: 10, maxHeight: '90%' },
  dialog: { backgroundColor: color.surface, borderRadius: 22, paddingTop: space.xxxl, maxHeight: '92%', shadowColor: color.ink, shadowOpacity: 0.3, shadowRadius: 30, shadowOffset: { width: 0, height: 20 }, elevation: 12 },
  close: { position: 'absolute', top: space.lg, right: space.lg, width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center', zIndex: 1 },
  x: { fontFamily: font.ui, fontSize: type.title.size, color: color.textSecondary },
  handleRow: { alignItems: 'center', paddingBottom: space.sm + 2 },
  handle: { width: 40, height: 5, borderRadius: 3, backgroundColor: color.control },
  content: { gap: space.sm + 2, paddingBottom: space.md },
  title: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink },
  titleWide: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink, paddingRight: 40 },
  earlier: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, color: color.muted },
  footer: { gap: space.xs, paddingTop: space.sm },
  error: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.danger },
  cancel: { minHeight: touchTarget, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md },
  cancelText: { fontFamily: font.ui, fontSize: type.label.size, color: color.textSecondary },
});
