import { color, font, space, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { Redirect, router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { useHoldRead } from '../me/deletion/useHold';
import { MOOD } from '../open/moods';
import { Finding } from '../open/Finding';
import { OpenFrame } from '../open/OpenFrame';
import { useSession } from '../session/context';
import { hrefFor } from './resume';
import { useOnboarding } from './useOnboarding';

/**
 * A signed-in doctor at the front door: finds where they left off (the server's profile) and goes there, so a
 * new doctor starts onboarding, an unfinished one resumes it, and a finished one lands home.
 */
export function Resume() {
  const { signOut } = useSession();
  const { load, retry } = useOnboarding();
  // A finished doctor always lands home, even when a retired stage reads as no stage: Today sends them to the switch.
  const p = load.state === 'ready' ? load.data.profile : null;
  // An open request to delete the account comes before setup (D-55, rule 8): the hold as last read, never the
  // onboarding cache (which keeps the me() of sign-in, also after Keep).
  const { hold, failed } = useHoldRead();
  if (hold) return <Redirect href="/keep-account" />;
  if (load.state === 'ready' && (hold === null || failed)) return <Redirect href={hrefFor(p?.completedAt ? 'done' : (p?.step ?? 'stage'))} />;
  if (load.state !== 'error') return <Finding />;
  return (
    <OpenFrame mood={MOOD.signIn}>
    <View style={styles.box} accessibilityRole="alert">
      <Text style={styles.text}>{load.message}</Text>
      <Button label="Try again" onPress={retry} />
      <Button label="Sign out" variant="link" onPress={() => void signOut()} />
      <Button label="Delete my account" variant="link" onPress={() => router.push('/delete-account')} />
    </View>
    </OpenFrame>
  );
}

const styles = StyleSheet.create({
  box: { gap: space.sm },
  text: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted, textAlign: 'center' },
});
