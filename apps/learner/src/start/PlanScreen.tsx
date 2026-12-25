import type { DailyMinutes } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import { Button, FieldError } from '@skillrx/ui';
import { Redirect, router } from 'expo-router';
import { StyleSheet, Text } from 'react-native';
import { MOOD } from '../open/moods';
import { useSession } from '../session/context';
import { isSavingStart, setStartDraft, useStartDraft } from './draft';
import { flagOf } from './flagOf';
import { PlanCard } from './PlanCard';
import { PlanLoading } from './PlanLoading';
import { PlanProblem } from './PlanProblem';
import { StartFrame } from './StartFrame';
import { usePublicPlan } from './usePublicPlan';
import { NOT_SAVED, useSaveAgain } from './useSaveAgain';

/** Spine step 5 (ADR-0042): her plan, every number and sentence the server's, then "Save my plan". The sky is light. */
export function PlanScreen() {
  const draft = useStartDraft();
  const plan = usePublicPlan(draft);
  const { status } = useSession();
  const again = useSaveAgain();
  // Signed in with her answers still owed (the save after the code failed): Save saves them here, and says why.
  // Signed in with nothing saved yet (a new number met at "I have an account"), the save step asks only her name.
  const owed = status === 'signedIn' && isSavingStart();
  if (!draft.segment) return <Redirect href="/" />;
  const back = () => (router.canGoBack() ? router.back() : router.replace('/start/time'));
  const p = plan.state === 'ready' ? plan.plan : null;
  const stale = plan.state === 'ready' && plan.stale;
  // Hers has no notes yet: the one that has the most to read, until it opens.
  const other = p && !p.tonight && draft.specialtyId ? [...p.options.specialties].sort((a, b) => (b.notes ?? 0) - (a.notes ?? 0)).find((s) => s.notes && s.id !== draft.specialtyId) : undefined;
  const footer = (
    <>
      {/* She is only here signed in because the save after the code failed: say so until it is saved. */}
      {owed && !again.busy ? <FieldError message={NOT_SAVED} /> : null}
      {/* Her answers are sent only with the plan made from them in front of her, never an older one still on screen. */}
      <Button
        label={again.busy ? 'Saving…' : 'Save my plan'}
        busy={again.busy}
        disabled={!p || stale}
        onPress={() => (owed ? void again.save() : router.navigate('/start/save'))}
      />
      <Text style={styles.small}>Free to start. No card needed.</Text>
    </>
  );
  return (
    <StartFrame mood={MOOD.plan(!!p?.tonight)} flag={flagOf(p, stale)} step={3} onBack={back} footer={footer}>
      {plan.state === 'error' ? (
        <PlanProblem message={plan.message} onRetry={plan.retry} />
      ) : p ? (
        <PlanCard
          plan={p}
          stale={stale}
          onUseMinutes={(m) => setStartDraft({ minutes: m as DailyMinutes })}
          instead={other ? { name: other.name, onUse: () => setStartDraft({ specialtyId: other.id }) } : null}
        />
      ) : (
        <PlanLoading />
      )}
    </StartFrame>
  );
}

const styles = StyleSheet.create({
  small: { paddingTop: space.xs, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted, textAlign: 'center' },
});
