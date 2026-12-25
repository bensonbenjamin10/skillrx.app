import type { CodeChannel } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import { Redirect, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { AdNotice } from '../me/ad/AdNotice';
import { MOOD } from '../open/moods';
import { OpenFrame } from '../open/OpenFrame';
import { useSession } from '../session/context';
import { markSavingStart } from '../start/draft';
import { NumberForm } from './NumberForm';
import { setPendingSignIn } from './pending';
import { useSendCode } from './useSendCode';
import { useTerms } from './useTerms';

/** "I have an account" (ADR-0042): her number, then the code, then Today. A new number is sent to the opening. */
export function PhoneScreen() {
  const { status } = useSession();
  const { terms } = useTerms();
  const [number, setNumber] = useState('');
  const { send: sendCode, check, busy, error, setError } = useSendCode();
  const [notice, setNotice] = useState(false);
  // A fresh start: an old, unfinished code screen can't be reopened, and this sign-in is not the opening's save.
  useEffect(() => {
    setPendingSignIn(null);
    markSavingStart(false);
  }, []);

  if (status === 'signedIn') return <Redirect href="/" />;
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));
  return (
    <OpenFrame mood={MOOD.signIn} say={{ line: 'Welcome back. Your plan is where you left it.' }} title="Welcome back" onBack={back}>
      <NumberForm
        autoFocus
        number={number}
        onNumber={(v) => {
          setNumber(v);
          setError(null);
        }}
        onLeave={() => check(number)}
        error={error}
        busy={busy}
        onSend={(channel?: CodeChannel) => void sendCode(number, channel)}
        termsUrl={terms.url}
        onNotice={() => setNotice(true)}
      />
      <Text style={styles.newHere}>
        New here?{' '}
        <Text accessibilityRole="link" style={styles.link} onPress={() => router.replace('/')}>
          See your plan first
        </Text>
      </Text>
      <AdNotice open={notice} onClose={() => setNotice(false)} />
    </OpenFrame>
  );
}

const styles = StyleSheet.create({
  newHere: { marginTop: space.lg, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.muted, textAlign: 'center' },
  link: { fontFamily: font.uiSemibold, color: color.tealText },
});
