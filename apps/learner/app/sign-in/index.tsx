import { indianMobileToE164, type CodeChannel } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import { Button, FieldError } from '@skillrx/ui';
import { Redirect, router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AdNotice } from '../../src/me/ad/AdNotice';
import { useSession } from '../../src/session/context';
import { isCode, signInError } from '../../src/sign-in/errors';
import { setPendingSignIn } from '../../src/sign-in/pending';
import { PhoneField } from '../../src/sign-in/PhoneField';
import { SignInFrame } from '../../src/sign-in/SignInFrame';
import { TermsNote } from '../../src/sign-in/TermsNote';
import { useTerms } from '../../src/sign-in/useTerms';

/** Spine step 2a: the WhatsApp number (boards "Your WhatsApp number", "Sign in (tablet)", "Sign in (web)"). */
export default function PhoneEntry() {
  const { client, status } = useSession();
  const inflight = useRef(false); // a double tap or Enter plus a tap must not spend two of the three sends
  const { terms } = useTerms();
  const [number, setNumber] = useState('');
  const [busy, setBusy] = useState<CodeChannel | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState(false);
  useEffect(() => setPendingSignIn(null), []); // a fresh start: an old, unfinished code screen can't be reopened

  if (status === 'signedIn') return <Redirect href="/" />;

  const send = async (channel?: CodeChannel) => {
    if (inflight.current) return;
    const phone = indianMobileToE164(number);
    if (!phone) {
      setError('Enter your 10-digit mobile number, like 98765\u00a043210.');
      return;
    }
    inflight.current = true;
    setError(null);
    setBusy(channel ?? 'whatsapp');
    try {
      const r = await client.identity.startSignIn({ phone, channel });
      setPendingSignIn({ phone, channel: r.channel, resendAfterSeconds: r.resendAfterSeconds, alternatives: r.alternatives, delayed: false });
      router.push('/sign-in/code');
    } catch (e) {
      // The send timed out at the provider; the code may still arrive, so the code screen waits for it.
      if (isCode(e, 'CODE_DELAYED')) {
        setPendingSignIn({ phone, channel: channel ?? 'whatsapp', resendAfterSeconds: 0, alternatives: channel === 'sms' ? [] : ['sms'], delayed: true });
        router.push('/sign-in/code');
      } else setError(signInError(e));
    } finally {
      inflight.current = false;
      setBusy(null);
    }
  };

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
