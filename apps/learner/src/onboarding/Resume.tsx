import { color, font, space, type } from '@skillrx/tokens';
import { BONES, Button, Skeleton } from '@skillrx/ui';
import { Redirect } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { useSession } from '../session/context';
import { hrefFor } from './resume';
import { useOnboarding } from './useOnboarding';

/**
 * Welcome's footer for a signed-in doctor: finds where they left off (the server's profile) and goes there, so a
 * new doctor starts onboarding, an unfinished one resumes it, and a finished one lands home.
 */
export function Resume() {
  const { signOut } = useSession();
  const { load, retry } = useOnboarding();
  // A finished doctor always lands home, even when a retired stage reads as no stage: Today sends them to the switch.
  const p = load.state === 'ready' ? load.data.profile : null;
  if (load.state === 'ready') return <Redirect href={hrefFor(p?.completedAt ? 'done' : (p?.step ?? 'stage'))} />;
  if (load.state === 'loading') return <Skeleton bones={BONES.actions} label="Loading your path" />;
  return (
    <View style={styles.box} accessibilityRole="alert">
      <Text style={styles.text}>{load.message}</Text>
      <Button label="Try again" onPress={retry} />
      <Button label="Sign out" variant="link" onPress={() => void signOut()} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: space.sm },
  text: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted, textAlign: 'center' },
});
