import type { CodeChannel } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import { Button, FieldError } from '@skillrx/ui';
import { Redirect } from 'expo-router';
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

/** Spine step 2a: the WhatsApp number (boards "Your WhatsApp number", "Sign in (tablet)", "Sign in (web)"). */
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
      <Text accessibilityRole="header" style={styles.title}>Your WhatsApp number</Text>
      <Text style={styles.lede}>We’ll send a 6-digit code. No password to remember.</Text>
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
  actions: { marginTop: space.xxl, marginBottom: space.lg, gap: space.xs },
});
