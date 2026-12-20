import { formatDayMonth, weekday, type CodeChannel } from '@skillrx/contracts';
import { color, font, numerals, radius, space, type } from '@skillrx/tokens';
import { Button, FieldError, RxMark, useLayout } from '@skillrx/ui';
import { Redirect, router } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { StyleSheet, Text, View, type TextInput } from 'react-native';
import { AdNotice } from '../me/ad/AdNotice';
import { useSession } from '../session/context';
import { PhoneField } from '../sign-in/PhoneField';
import { TermsNote } from '../sign-in/TermsNote';
import { useSendCode } from '../sign-in/useSendCode';
import { useTerms } from '../sign-in/useTerms';
import { markSavingStart, setStartDraft, startDraft, useStartDraft } from './draft';
import { NameField } from './NameField';
import { PlanAside } from './PlanAside';
import { PlanProblem } from './PlanProblem';
import { StartFrame } from './StartFrame';
import { usePublicPlan } from './usePublicPlan';
import { NOT_SAVED, useSaveAgain } from './useSaveAgain';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const finishWords = (iso: string) => `${DAYS[weekday(iso)]} ${formatDayMonth(iso, true)}`;

/**
 * Spine step 6 (boards OP5, OP15, OP18): her plan named at the top, then her name (optional) and number. The code is
 * sent here; her answers stay on the device until it checks (ADR-0034 §3), and the code screen saves them.
 */
export function SaveScreen() {
  const { status } = useSession();
  const draft = useStartDraft();
  const plan = usePublicPlan(draft);
  const rail = useLayout('form', true).asideWidth > 0;
  const { terms } = useTerms();
  const [number, setNumber] = useState('');
  const [notice, setNotice] = useState(false);
  const phoneRef = useRef<ComponentRef<typeof TextInput> | null>(null);
  const p = plan.state === 'ready' ? plan.plan : plan.last;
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
  const send = (channel?: CodeChannel) => (current ? void sendCode(number, channel) : undefined);
  const exam = p?.options.exams.find((e) => e.id === p.chosen.examId)?.name;

  const saveNow = () => {
    if (!current) return;
    fill();
    void again.save();
  };
  const actions = signedIn ? (
    <View style={styles.actions}>
      {again.failed ? <FieldError message={NOT_SAVED} /> : null}
      <Button label={again.busy ? 'Saving…' : 'Save my plan'} onPress={saveNow} busy={again.busy} disabled={!current} />
    </View>
  ) : (
    <View style={styles.actions}>
      <Button label={busy === 'whatsapp' ? 'Sending…' : 'Send code on WhatsApp'} onPress={() => send()} busy={busy === 'whatsapp'} disabled={!current || busy === 'sms'} />
      <Button label={busy === 'sms' ? 'Sending…' : 'Get it by SMS instead'} variant="link" onPress={() => send('sms')} busy={busy === 'sms'} disabled={!current || busy === 'whatsapp'} />
      <TermsNote termsUrl={terms.url} onNotice={() => setNotice(true)} />
    </View>
  );
  return (
    <StartFrame step={null} onBack={back} aside={<PlanAside step={3} plan={p} stale={!current} />} footer={rail ? undefined : actions}>
      <Text accessibilityRole="header" style={styles.title}>Save my plan</Text>
      <Text style={styles.lede}>{signedIn ? 'It is saved to your number, and tonight’s note opens.' : 'We send a 6-digit code to your WhatsApp. No password.'}</Text>
      {!rail && p ? (
        <View style={styles.summary}>
          <RxMark size={24} />
          <Text style={styles.summaryText}>
            {exam ? `${exam} · ` : ''}
            <Text style={styles.num}>{draft.minutes} min</Text> a day
            {p.finish ? (
              <>
                {'\n'}Finish by <Text style={[styles.num, styles.strong]}>{finishWords(p.finish.by)}</Text>
              </>
            ) : null}
          </Text>
        </View>
      ) : null}
      <Text style={styles.label}>What should Rx call you?</Text>
      <NameField value={draft.name} onChange={(name) => setStartDraft({ name })} onSubmit={() => (signedIn ? saveNow() : phoneRef.current?.focus())} />
      {signedIn ? null : (
        <>
          <Text style={styles.label}>WhatsApp number</Text>
          <PhoneField
            inputRef={phoneRef}
            autoFocus={false}
            value={number}
            onChange={(v) => {
              setNumber(v);
              setError(null);
            }}
            onLeave={() => check(number)}
            onSubmit={() => send()}
          />
          <View style={styles.hintBox}>{error ? <FieldError message={error} /> : <Text style={styles.hint}>Use the number you have WhatsApp on.</Text>}</View>
        </>
      )}
      {plan.state === 'error' ? <PlanProblem message={plan.message} onRetry={plan.retry} /> : null}
      {rail ? actions : null}
      <AdNotice open={notice} onClose={() => setNotice(false)} />
    </StartFrame>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: space.lg, fontFamily: font.heading, fontSize: type.pageTitle.size, lineHeight: type.pageTitle.line, color: color.ink },
  lede: { marginTop: space.sm, marginBottom: space.lg, fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line, color: color.textSecondary },
  summary: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderRadius: radius.md, borderWidth: 1, borderColor: color.border, backgroundColor: color.surface },
  summaryText: { flex: 1, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  num: numerals,
  strong: { fontFamily: font.uiSemibold, color: color.ink },
  label: { marginTop: space.lg, marginBottom: space.sm, fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
  // Two lines are kept for the hint or the error that replaces it, so the actions never move when one swaps in.
  hintBox: { marginTop: space.sm, minHeight: type.label.line * 2 },
  hint: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.muted },
  actions: { gap: space.xs, marginTop: space.lg },
});
