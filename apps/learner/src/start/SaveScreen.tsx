import type { CodeChannel } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import { Button, FieldError } from '@skillrx/ui';
import { Redirect, router } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { StyleSheet, Text, type TextInput } from 'react-native';
import { AdNotice } from '../me/ad/AdNotice';
import { MOOD } from '../open/moods';
import { useSession } from '../session/context';
import { NumberForm } from '../sign-in/NumberForm';
import { useSendCode } from '../sign-in/useSendCode';
import { useTerms } from '../sign-in/useTerms';
import { markSavingStart, setStartDraft, startDraft, useStartDraft } from './draft';
import { flagOf } from './flagOf';
import { NameField } from './NameField';
import { PlanProblem } from './PlanProblem';
import { StartFrame } from './StartFrame';
import { usePublicPlan } from './usePublicPlan';
import { NOT_SAVED, useSaveAgain } from './useSaveAgain';

/** Rx speaks to her as she writes her name. */
const hello = (name: string): string => (name.trim() ? `Hello, ${name.trim()}. Your plan is kept with this number.` : 'What should I call you?');

/**
 * Spine step 6 (ADR-0042): her name (optional) and number, and Rx greeting her by it. The code is sent here; her
 * answers stay on the device until it checks (ADR-0034 §3), and the code screen saves them.
 */
export function SaveScreen() {
  const { status } = useSession();
  const draft = useStartDraft();
  const plan = usePublicPlan(draft);
  const { terms } = useTerms();
  const [number, setNumber] = useState('');
  const [notice, setNotice] = useState(false);
  const phoneRef = useRef<ComponentRef<typeof TextInput> | null>(null);
  // Sent only with the plan made from her answers in front of her, never an older one still on screen.
  const current = plan.state === 'ready' && !plan.stale ? plan.plan : null;
  // The answers she saw are the ones saved: the server's defaults (the plan's `chosen`) only for any she left.
  const fill = () => {
    const d = startDraft();
    if (current)
      setStartDraft({
        specialtyId: d.specialtyId ?? current.chosen.specialtyId,
        residencyYear: d.residencyYear ?? current.chosen.residencyYear,
        examId: d.examId ?? current.chosen.examId,
      });
  };
  const { send: sendCode, check, busy, error, setError } = useSendCode(() => {
    fill();
    markSavingStart(true);
  });
  const again = useSaveAgain();
  if (!draft.segment) return <Redirect href="/" />;
  // Signed in already (OP17): her number is known, so the save asks only her name and saves at once.
  const signedIn = status === 'signedIn';
  const back = () => (router.canGoBack() ? router.back() : router.replace('/start/plan'));
  const saveNow = () => {
    if (!current) return;
    fill();
    void again.save();
  };
  return (
    <StartFrame mood={MOOD.save} say={{ line: hello(draft.name) }} flag={flagOf(plan.state === 'ready' ? plan.plan : plan.last)} title="Save my plan" onBack={back}>
      <Text style={styles.label}>Your name</Text>
      <NameField value={draft.name} onChange={(name) => setStartDraft({ name })} onSubmit={() => (signedIn ? saveNow() : phoneRef.current?.focus())} />
      {plan.state === 'error' ? <PlanProblem message={plan.message} onRetry={plan.retry} /> : null}
      {signedIn ? (
        <>
          {again.failed ? <FieldError message={NOT_SAVED} /> : null}
          <Button label={again.busy ? 'Saving…' : 'Save my plan'} onPress={saveNow} busy={again.busy} disabled={!current} style={styles.save} />
        </>
      ) : (
        <NumberForm
          inputRef={phoneRef}
          number={number}
          onNumber={(v) => {
            setNumber(v);
            setError(null);
          }}
          onLeave={() => check(number)}
          error={error}
          busy={busy}
          disabled={!current}
          onSend={(channel?: CodeChannel) => (current ? void sendCode(number, channel) : undefined)}
          termsUrl={terms.url}
          onNotice={() => setNotice(true)}
        />
      )}
      <AdNotice open={notice} onClose={() => setNotice(false)} />
    </StartFrame>
  );
}

const styles = StyleSheet.create({
  label: { marginTop: space.sm, marginBottom: space.sm, fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
  save: { marginTop: space.lg },
});
