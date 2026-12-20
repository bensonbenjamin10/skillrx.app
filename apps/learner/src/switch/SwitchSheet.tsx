import type { SwitchBody } from '@skillrx/contracts';
import { color, font, radius, space, touchTarget, type } from '@skillrx/tokens';
import { Button, Sheet } from '@skillrx/ui';
import { useEffect, useRef, type ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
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
  /** A change already made as it opens: her answers from the opening (ADR-0034 §4, "Use my new answers"). */
  initial?: SwitchBody;
}

/**
 * Spine step 14, switch stage or goal (board "Switch"): a sheet over Today on phones, a centred card on tablet and
 * web (the one `Sheet`). Every pick is previewed by the server and nothing is saved until "Re-plan my path"; Cancel,
 * the scrim or ✕ leave the goal, Today and the history as they were. Reading, cards and answers are never touched.
 */
export function SwitchSheet({ open, onClose, onSwitched, initial }: Props) {
  const s = useSwitch(open, initial);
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
        <ChangeNote saved={saved} preview={s.preview} needsYear={waitingYear} onRetry={s.retry} />
        {earlier ? <Text style={styles.earlier}>{earlierLine(options, earlier)}</Text> : null}
      </>
    );
  }

  return (
    <Sheet open={open} onClose={onClose} closeLabel="Cancel the switch" accessibilityLabel="Where do you stand right now?">
      {/* The ✕ at every size (the Sheet's), and Cancel the one text action (round 2, A43). */}
      <ScrollView
        ref={(r) => {
          scroll.current = r;
        }}
        style={styles.scroll}
        contentContainerStyle={styles.content} bounces={false} keyboardShouldPersistTaps="handled">
        <Text accessibilityRole="header" style={styles.title}>Where do you stand right now?</Text>
        {body}
      </ScrollView>
      <View style={styles.footer}>
        {s.saveError ? <Text accessibilityRole="alert" style={styles.error}>{s.saveError}</Text> : null}
        <Button label={s.saving ? 'Saving…' : minutesOnly ? 'Save my daily time' : 'Re-plan my path'} onPress={() => void replan()} busy={s.saving} disabled={!changed} />
        <Button variant="link" label="Cancel" onPress={onClose} style={styles.cancel} />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  scroll: { flexShrink: 1 },
  content: { gap: space.sm + 2, paddingBottom: space.md },
  title: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink, paddingRight: 40 },
  earlier: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, color: color.muted },
  footer: { gap: space.xs, paddingTop: space.sm },
  error: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.danger },
  cancel: { minHeight: touchTarget, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md },
});
