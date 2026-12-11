import { color, font, space, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ConnectFrame } from '../src/connect-ai/ConnectFrame';
import { Connections } from '../src/connect-ai/Connections';
import { ConsentFlow } from '../src/connect-ai/ConsentFlow';
import { ProblemBox } from '../src/connect-ai/ProblemBox';
import type { ConsentProblem } from '../src/connect-ai/words';
import { OFFLINE } from '../src/onboarding/errors';
import { StateView } from '../src/onboarding/StateView';
import { useSession } from '../src/session/context';
import { setAfterSignIn } from '../src/sign-in/pending';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Connect an AI app (ADR-0004): Claude or ChatGPT sends the admin here with `?request=<id>`. They sign in with the
 * usual WhatsApp code if they have to, come back here, and allow or deny. Opened without a request, it shows how to
 * connect and the connected apps. Scaffolding for the admin connector: no learner reaches it.
 */
export default function ConnectAi() {
  const { status, signOut, retry } = useSession();
  const params = useLocalSearchParams<{ request?: string }>();
  const requestId = typeof params.request === 'string' && UUID.test(params.request) ? params.request : null;
  const [problem, setProblem] = useState<ConsentProblem | null>(null);

  const signIn = () => {
    setAfterSignIn(requestId ? `/connect-ai?request=${requestId}` : '/connect-ai');
    router.push('/sign-in');
  };

  let body;
  if (status === 'loading') body = <StateView />;
  else if (status === 'unreachable') body = <StateView error={OFFLINE} onRetry={retry} />;
  else if (status === 'signedOut')
    body = (
      <View>
        <Text style={styles.step}>CONNECT AN AI APP</Text>
        <Text accessibilityRole="header" style={styles.title}>Sign in to continue</Text>
        <Text style={styles.lede}>
          {requestId ? 'An AI app asked to connect to SkillRx admin. ' : ''}Sign in with your admin WhatsApp number, and you’ll come
          straight back here.
        </Text>
        <View style={styles.actions}>
          <Button label="Sign in with WhatsApp" onPress={signIn} />
        </View>
      </View>
    );
  else if (problem)
    body = <ProblemBox problem={problem} onRetry={() => setProblem(null)} onSignOut={() => { setProblem(null); void signOut(); }} />;
  else if (requestId) body = <ConsentFlow requestId={requestId} />;
  else body = <Connections onProblem={setProblem} />;

  return <ConnectFrame>{body}</ConnectFrame>;
}

const styles = StyleSheet.create({
  step: { fontFamily: font.uiSemibold, fontSize: type.caption.size, letterSpacing: 0.4, color: color.muted },
  title: { fontFamily: font.heading, fontSize: type.display.size, lineHeight: type.display.line, color: color.ink, marginTop: space.sm },
  lede: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary, marginTop: space.sm },
  actions: { marginTop: space.xxl },
});
