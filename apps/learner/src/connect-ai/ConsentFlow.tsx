import { color, font, space } from '@skillrx/tokens';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { StateView } from '../onboarding/StateView';
import { useSession } from '../session/context';
import { ConsentCard } from './ConsentCard';
import { ProblemBox } from './ProblemBox';
import { useConsent } from './useConsent';
import { APP_NAME } from './words';

/** A signed-in doctor answering one connection request: loading, a problem, the card, then back to the app. */
export function ConsentFlow({ requestId }: { requestId: string }) {
  const { signOut } = useSession();
  const { state, decide, retry } = useConsent(requestId);
  if (state.kind === 'loading') return <StateView />;
  if (state.kind === 'problem') return <ProblemBox problem={state.problem} onRetry={retry} onSignOut={() => void signOut()} />;
  if (state.kind === 'leaving')
    return (
      <View style={styles.leaving} accessibilityRole="alert">
        <ActivityIndicator color={color.teal} />
        <Text style={styles.leavingText}>
          {state.decision === 'allow' ? 'Connected.' : 'You said no; nothing was shared.'} Taking you back to {APP_NAME[state.app]}…
        </Text>
      </View>
    );
  return (
    <ConsentCard view={state.view} busy={state.busy} failed={state.failed} onAllow={() => void decide('allow')} onDeny={() => void decide('deny')} />
  );
}

const styles = StyleSheet.create({
  leaving: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginTop: space.xxl },
  leavingText: { flex: 1, fontFamily: font.uiMedium, fontSize: 15, lineHeight: 22, color: color.ink },
});
