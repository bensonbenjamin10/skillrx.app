import type { DailyMinutes } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import { Button, FieldError, useLayout } from '@skillrx/ui';
import { Redirect, router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { useSession } from '../session/context';
import { isSavingStart, setStartDraft, useStartDraft } from './draft';
import { PlanAside } from './PlanAside';
import { PlanCard } from './PlanCard';
import { PlanLoading } from './PlanLoading';
import { PlanProblem } from './PlanProblem';
import { StartFrame } from './StartFrame';
import { usePublicPlan } from './usePublicPlan';
import { NOT_SAVED, useSaveAgain } from './useSaveAgain';

const SAVE_NOTE = 'Saved to your WhatsApp number · free to start';

/**
 * Spine step 5 (boards OP4, OP4b, OP10, OP14): her plan, every number and sentence the server's, then "Save my plan".
 * On the web the plan fills the dark panel and the column asks her to save it.
 */
export function PlanScreen() {
  const draft = useStartDraft();
  const plan = usePublicPlan(draft);
  const rail = useLayout('form', true).asideWidth > 0;
  const { status } = useSession();
  const again = useSaveAgain();
  // Signed in with her answers still owed (the save after the code failed): Save saves them here, and says why.
  // Signed in with nothing saved yet (a new number met at "I have an account"), the save step asks only her name.
  const owed = status === 'signedIn' && isSavingStart();
  if (!draft.segment) return <Redirect href="/" />;
  const back = () => (router.canGoBack() ? router.back() : router.replace('/start/exam'));
  const p = plan.state === 'ready' ? plan.plan : null;
  const stale = plan.state === 'ready' && plan.stale;
  const use = (m: number) => setStartDraft({ minutes: m as DailyMinutes });
  // Her answers are sent only with the plan made from them in front of her, never an older one still on screen.
  const save = (
    <Button
      label={again.busy ? 'Saving…' : 'Save my plan'}
      busy={again.busy}
      disabled={!p || stale}
      onPress={() => (owed ? void again.save() : router.navigate('/start/save'))}
    />
  );
  // She is only here signed in because the save after the code failed: say so until it is saved.
  const problem = owed && !again.busy ? <FieldError message={NOT_SAVED} /> : null;
  const change = <Button variant="link" size="md" label="Change my answers" onPress={back} style={styles.change} />;
  const body = plan.state === 'error' ? <PlanProblem message={plan.message} onRetry={plan.retry} /> : p ? <PlanCard plan={p} stale={stale} onUseMinutes={use} /> : <PlanLoading />;

  if (rail)
    return (
      <StartFrame step={3} onBack={back} aside={<PlanAside step={3} plan={p} stale={stale} onUseMinutes={use} />}>
        <Text accessibilityRole="header" style={styles.title}>Your plan</Text>
        <Text style={styles.lede}>Save it to your WhatsApp number to start tonight’s note. Free to start, no card needed.</Text>
        {plan.state === 'error' ? <View style={styles.gap}>{body}</View> : null}
        <View style={styles.gap}>{save}</View>
        {problem}
        {change}
      </StartFrame>
    );
  return (
    <StartFrame
      step={3}
      onBack={back}
      aside={null}
      footer={
        <View style={styles.footer}>
          {problem}
          {save}
          <Text style={styles.small}>{SAVE_NOTE}</Text>
        </View>
      }
    >
      <Text accessibilityRole="header" style={styles.title}>Your plan</Text>
      {body}
      {change}
    </StartFrame>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: space.xxl, marginBottom: space.lg, fontFamily: font.heading, fontSize: type.pageTitle.size, lineHeight: type.pageTitle.line, color: color.ink },
  lede: { fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line, color: color.textSecondary },
  gap: { marginTop: space.xxl },
  change: { alignSelf: 'flex-start', marginTop: space.sm },
  footer: { gap: space.sm },
  small: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted, textAlign: 'center' },
});
