import { color, font, space, type } from '@skillrx/tokens';
import { BONES, Button, Skeleton, useLayout } from '@skillrx/ui';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { ChoiceCard } from '../onboarding/ChoiceCard';
import { setStartDraft, useStartDraft } from './draft';
import { PlanAside } from './PlanAside';
import { PlanProblem } from './PlanProblem';
import { StartFrame } from './StartFrame';
import { StepBar } from './StepBar';
import { usePublicPlan } from './usePublicPlan';

/**
 * Spine steps 1 and 2 (ADR-0034, boards OP1, OP8, OP12): the first screen is the first question. The promise says what
 * she gets before her number; "I have an account" goes to sign-in.
 */
export function StageScreen() {
  const draft = useStartDraft();
  // The options come with the default plan; her own plan is asked for from step 2.
  const plan = usePublicPlan({ ...draft, segment: null });
  const { asideWidth } = useLayout('form', true);
  const grid = asideWidth > 0;
  const options = plan.state === 'ready' ? plan.plan.options : (plan.last?.options ?? null);

  const pick = (id: NonNullable<typeof draft.segment>) => {
    if (id === draft.segment) return;
    const s = options?.segments.find((x) => x.id === id);
    // A new stage asks its own questions: the old specialty, year, exam and date were the old stage's.
    setStartDraft({ segment: id, specialtyId: null, residencyYear: s?.hasResidencyYear ? 1 : null, examId: null, date: null });
  };

  const footer = (
    <View style={styles.footer}>
      <Button label="Continue" disabled={!draft.segment} onPress={() => router.navigate('/start/exam')} />
      <Text style={styles.small}>Free to start · no card needed</Text>
    </View>
  );
  return (
    <StartFrame step={1} aside={<PlanAside step={1} plan={null} />} footer={footer}>
      <Text accessibilityRole="header" style={styles.title}>See your plan before you sign up</Text>
      <Text style={styles.lede}>A few quick answers, and Rx shows when you finish and tonight’s first note.</Text>
      <View style={styles.bar}><StepBar step={1} /></View>
      <Text style={styles.question}>Where do you stand?</Text>
      {options ? (
        <View style={[styles.cards, grid && styles.grid]} accessibilityRole="radiogroup" accessibilityLabel="Where do you stand?">
          {options.segments.map((s) => (
            <View key={s.id} style={grid ? styles.half : null}>
              <ChoiceCard title={s.title} subtitle={s.subtitle} selected={draft.segment === s.id} onPress={() => pick(s.id)} />
            </View>
          ))}
        </View>
      ) : plan.state === 'error' ? (
        <PlanProblem message={plan.message} onRetry={plan.retry} />
      ) : (
        <Skeleton bones={BONES.form} label="Loading" />
      )}
    </StartFrame>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: space.xxl, fontFamily: font.heading, fontSize: type.pageTitle.size, lineHeight: type.pageTitle.line, color: color.ink },
  lede: { marginTop: space.sm, fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line, color: color.textSecondary },
  bar: { marginTop: space.xxl },
  question: { marginTop: space.xxl, marginBottom: space.md, fontFamily: font.uiSemibold, fontSize: type.headline.size, lineHeight: type.headline.line, color: color.ink },
  cards: { gap: space.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: space.md, columnGap: space.md },
  half: { flexBasis: 0, flexGrow: 1, minWidth: '40%' },
  footer: { gap: space.sm },
  small: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted, textAlign: 'center' },
});
