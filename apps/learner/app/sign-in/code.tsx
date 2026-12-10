import { CodeChannel, formatIndianMobile } from '@skillrx/contracts';
import { color, font, radius, space } from '@skillrx/tokens';
import { Button, useLayout } from '@skillrx/ui';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSession } from '../../src/session/context';
import { CODE_LENGTH, CodeCells } from '../../src/sign-in/CodeCells';
import { CodeTools } from '../../src/sign-in/CodeTools';
import { isCode, signInError } from '../../src/sign-in/errors';
import { SignInFrame } from '../../src/sign-in/SignInFrame';
import { TermsNote } from '../../src/sign-in/TermsNote';
import { useCountdown } from '../../src/sign-in/useCountdown';
import { useTerms } from '../../src/sign-in/useTerms';

type Problem = { kind: 'invalid' | 'expired' | 'terms' | 'other'; message: string } | null;
const channelOf = (v: unknown): CodeChannel => (CodeChannel.safeParse(v).success ? (v as CodeChannel) : 'whatsapp');
const LABEL: Record<CodeChannel, string> = { whatsapp: 'WhatsApp', sms: 'SMS' };

/** Spine step 2b: the code (boards "SignUp", "Sign in (web)", States). Checks itself once all six digits are in. */
export default function CodeEntry() {
  const p = useLocalSearchParams<{ phone: string; channel: string; resend: string; alt: string; delayed: string }>();
  const phone = String(p.phone ?? '');
  const { client, signedIn } = useSession();
  const { terms, reload } = useTerms();
  const desktop = useLayout('form', true).layoutClass === 'desktop';
  const [channel, setChannel] = useState<CodeChannel>(channelOf(p.channel));
  const [alternatives, setAlternatives] = useState<CodeChannel[]>(
    String(p.alt ?? '').split(',').filter((a): a is CodeChannel => CodeChannel.safeParse(a).success),
  );
  const [left, restart] = useCountdown(Number(p.resend) || 0);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Problem>(
    p.delayed ? { kind: 'other', message: 'Sending is slow right now. Your code may take a minute to arrive.' } : null,
  );

  if (!phone) return <Redirect href="/sign-in" />;

  const verify = async (digits: string, termsVersion = terms.version) => {
    setBusy(true);
    try {
      const session = await client.identity.verifySignIn({ phone, code: digits, termsVersion });
      await signedIn(session);
      router.replace('/');
    } catch (e) {
      if (isCode(e, 'TERMS_OUTDATED')) {
        await reload().catch(() => undefined);
        setProblem({ kind: 'terms', message: 'Our terms changed since this screen opened. Read them, then continue.' });
      } else if (isCode(e, 'CODE_EXPIRED')) {
        setProblem({ kind: 'expired', message: signInError(e) });
        setCode('');
      } else {
        setProblem({ kind: isCode(e, 'CODE_INVALID') ? 'invalid' : 'other', message: signInError(e) });
        setCode('');
      }
    } finally {
      setBusy(false);
    }
  };

  const onChange = (digits: string) => {
    setCode(digits);
    if (problem?.kind === 'invalid') setProblem(null);
    if (digits.length === CODE_LENGTH && !busy && problem?.kind !== 'terms') void verify(digits);
  };

  const resend = async (to?: CodeChannel) => {
    setBusy(true);
    setProblem(null);
    setCode('');
    try {
      const r = await client.identity.startSignIn({ phone, channel: to });
      setChannel(r.channel);
      setAlternatives(r.alternatives);
      restart(r.resendAfterSeconds);
    } catch (e) {
      if (isCode(e, 'CODE_DELAYED')) setProblem({ kind: 'other', message: 'Sending is slow right now. Your code may take a minute.' });
      else setProblem({ kind: 'other', message: signInError(e) });
    } finally {
      setBusy(false);
    }
  };

  const shown = formatIndianMobile(phone);
  return (
    <SignInFrame>
      {desktop ? (
        <View style={styles.doneBox}>
          <Text style={styles.step}>STEP 1 OF 2 · DONE</Text>
          <View style={styles.doneRow}>
            <Text style={styles.doneText}>WhatsApp number <Text style={styles.doneNumber}>{shown}</Text></Text>
            <Text accessibilityRole="button" style={styles.change} onPress={() => router.back()}>Change</Text>
          </View>
          <Text style={[styles.step, styles.stepTwo]}>STEP 2 OF 2</Text>
        </View>
      ) : null}
      <Text accessibilityRole="header" style={styles.title}>Enter the code we sent on {LABEL[channel]}</Text>
      {desktop ? null : (
        <Text style={styles.lede}>
          Sent to {shown}.{' '}
          <Text accessibilityRole="button" style={styles.change} onPress={() => router.back()}>Change number</Text>
        </Text>
      )}
      <CodeCells value={code} onChange={onChange} disabled={busy} invalid={problem?.kind === 'invalid'} />
      {problem ? (
        <View accessibilityRole="alert" style={[styles.problem, problem.kind === 'other' && styles.notice]}>
          <Text style={[styles.problemText, problem.kind === 'other' && styles.noticeText]}>{problem.message}</Text>
          {problem.kind === 'expired' ? <Button label="Send a new code" onPress={() => void resend()} disabled={busy} /> : null}
          {problem.kind === 'terms' ? (
            <Button label="Accept and continue" onPress={() => { setProblem(null); void verify(code, terms.version); }} disabled={busy || code.length !== CODE_LENGTH} />
          ) : null}
        </View>
      ) : null}
      {busy ? <Text style={styles.checking}>Checking…</Text> : null}
      <CodeTools
        channel={channel}
        secondsLeft={left}
        alternatives={alternatives}
        busy={busy}
        onPaste={onChange}
        onResend={(c) => void resend(c)}
      />
      <View style={styles.note}>
        <TermsNote termsUrl={terms.url} lead="It checks itself once all 6 digits are in." />
      </View>
    </SignInFrame>
  );
}

const styles = StyleSheet.create({
  doneBox: { gap: space.sm, marginBottom: space.xs },
  step: { fontFamily: font.uiSemibold, fontSize: 13, letterSpacing: 0.4, color: color.muted },
  stepTwo: { marginTop: 18 },
  doneRow: {
    flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: color.surface,
    borderColor: color.border, borderWidth: 1, borderRadius: radius.md, paddingVertical: space.md, paddingHorizontal: space.lg,
  },
  doneText: { flex: 1, fontFamily: font.ui, fontSize: 15, color: color.muted },
  doneNumber: { fontFamily: font.heading, fontSize: 17, color: color.ink },
  change: { fontFamily: font.uiSemibold, fontSize: 14, color: color.tealText, paddingVertical: space.md },
  title: { fontFamily: font.heading, fontSize: 28, lineHeight: 34, color: color.ink, marginTop: space.lg },
  lede: { fontFamily: font.ui, fontSize: 15, lineHeight: 22, color: color.textSecondary, marginTop: 10 },
  problem: { marginTop: space.lg, gap: space.md, padding: space.md, borderRadius: radius.md, backgroundColor: color.dangerTint },
  problemText: { fontFamily: font.uiMedium, fontSize: 14, lineHeight: 20, color: color.danger },
  notice: { backgroundColor: color.tealTint },
  noticeText: { color: color.tealText },
  checking: { marginTop: space.md, fontFamily: font.ui, fontSize: 13, color: color.muted },
  note: { marginTop: 14 },
});
