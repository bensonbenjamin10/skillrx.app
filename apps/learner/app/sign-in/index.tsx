import type { CodeChannel } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import { Button, FieldError } from '@skillrx/ui';
import { Redirect, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AdNotice } from '../../src/me/ad/AdNotice';
import { useSession } from '../../src/session/context';
import { setPendingSignIn } from '../../src/sign-in/pending';
import { PhoneField } from '../../src/sign-in/PhoneField';
import { SignInFrame } from '../../src/sign-in/SignInFrame';
import { TermsNote } from '../../src/sign-in/TermsNote';
import { useSendCode } from '../../src/sign-in/useSendCode';
import { markSavingStart } from '../../src/start/draft';
import { useTerms } from '../../src/sign-in/useTerms';

/** "I have an account" (board OP17, left): her number, then the code, then Today. A new number is sent to the opening. */
export default function PhoneEntry() {
  const { status } = useSession();
  const { terms } = useTerms();
  const [number, setNumber] = useState('');
  const { send: sendCode, busy, error, setError } = useSendCode();
  const [notice, setNotice] = useState(false);
  // A fresh start: an old, unfinished code screen can't be reopened, and this sign-in is not the opening's save.
  useEffect(() => {
    setPendingSignIn(null);
    markSavingStart(false);
  }, []);

  if (status === 'signedIn') return <Redirect href="/" />;

  const send = (channel?: CodeChannel) => sendCode(number, channel);

  return (
    <SignInFrame>
      <Text accessibilityRole="header" style={styles.title}>Welcome back</Text>
      <Text style={styles.lede}>Your plan and your reading are saved to your number. We’ll send a 6-digit code.</Text>
      <View style={styles.field}>
        <PhoneField value={number} onChange={(v) => { setNumber(v); setError(null); }} onSubmit={() => void send()} />
        <View style={styles.hintBox}>{error ? <FieldError message={error} /> : <Text style={styles.hint}>Use the number you have WhatsApp on.</Text>}</View>
      </View>
      <View style={styles.actions}>
        <Button label={busy === 'whatsapp' ? 'Sending…' : 'Send code on WhatsApp'} onPress={() => void send()} busy={busy === 'whatsapp'} disabled={busy === 'sms'} />
        <Button
          label={busy === 'sms' ? 'Sending…' : 'Get it by SMS instead'}
          variant="link"
          onPress={() => void send('sms')}
          busy={busy === 'sms'}
          disabled={busy === 'whatsapp'}
        />
      </View>
      <TermsNote termsUrl={terms.url} onNotice={() => setNotice(true)} />
      <Text style={styles.newHere}>
        New here?{' '}
        <Text accessibilityRole="link" style={styles.link} onPress={() => router.replace('/')}>
          See your plan first
        </Text>
      </Text>
      <AdNotice open={notice} onClose={() => setNotice(false)} />
    </SignInFrame>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: font.heading, fontSize: type.pageTitle.size, lineHeight: type.pageTitle.line, color: color.ink, marginTop: space.lg },
  lede: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary, marginTop: 10 },
  field: { marginTop: 28, gap: space.sm },
  // Two lines are kept for the hint or the error that replaces it, so the actions never move when one swaps in.
  hintBox: { minHeight: type.label.line * 2 },
  hint: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.muted },
  newHere: { marginTop: space.lg, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted, textAlign: 'center' },
  link: { fontFamily: font.uiSemibold, color: color.tealText },
  actions: { marginTop: space.xxl, marginBottom: space.lg, gap: space.xs },
});
