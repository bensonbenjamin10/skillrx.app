import type { SwitchBody } from '@skillrx/contracts';
import { color, font, level, radius, space, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { clearStartDraft, type StartDraft } from './draft';
import { usePublicPlan } from './usePublicPlan';

/** Her answers from the opening as a change to her saved goal: only what she said, the rest stays as saved. */
export function switchOf(d: StartDraft): SwitchBody {
  return {
    ...(d.segment ? { segment: d.segment } : {}),
    ...(d.residencyYear !== null ? { residencyYear: d.residencyYear } : {}),
    ...(d.specialtyId !== null ? { specialtyId: d.specialtyId } : {}),
    ...(d.examId ? { examId: d.examId } : {}),
    ...(d.date ? { targetDate: d.date } : {}),
    dailyMinutes: d.minutes,
  };
}

interface Props {
  draft: StartDraft;
  /** Opens Change my goal with her new answers in it: one switch, her history kept (ADR-0034 §4). */
  onUseNew: (change: SwitchBody) => void;
}

/**
 * A number that already had a plan, met at "Save my plan" (board OP17, right): her saved plan won. Today opens with
 * this choice, the rest of Today dimmed behind it until she makes it.
 */
export function WelcomeBack({ draft, onUseNew }: Props) {
  const plan = usePublicPlan(draft);
  const p = plan.state === 'ready' ? plan.plan : plan.last;
  const exam = p?.options.exams.find((e) => e.id === (draft.examId ?? p.chosen.examId))?.name;
  return (
    <View style={styles.card} accessibilityRole="alert">
      <Text accessibilityRole="header" style={styles.title}>Welcome back. This is your saved plan.</Text>
      <Text style={styles.body}>
        {exam ? `Your answers just now were for ${exam} at ${draft.minutes} min a day. ` : ''}
        Your saved plan, your reading and your cards stay as they are unless you change it.
      </Text>
      <View style={styles.actions}>
        <Button size="md" label="Keep my plan" onPress={clearStartDraft} />
        <Button size="md" variant="secondary" label="Use my new answers" onPress={() => onUseNew(switchOf(draft))} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { ...level.card, padding: space.lg, gap: space.xs, borderRadius: radius.card, borderWidth: 1.5, borderColor: color.teal, backgroundColor: color.surface },
  title: { fontFamily: font.uiSemibold, fontSize: type.lead.size, lineHeight: type.lead.line, color: color.ink },
  body: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  actions: { marginTop: space.md, gap: space.sm },
});
