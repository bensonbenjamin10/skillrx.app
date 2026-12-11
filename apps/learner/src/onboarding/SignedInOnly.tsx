import { color, space } from '@skillrx/tokens';
import { BONES, Skeleton } from '@skillrx/ui';
import { Redirect } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSession } from '../session/context';

/** Onboarding and home are for a signed-in doctor; anyone else goes to Welcome. Loading shows shapes, not a spinner. */
export function SignedInOnly({ children }: { children: ReactNode }) {
  const { status } = useSession();
  if (status === 'signedOut' || status === 'unreachable') return <Redirect href="/" />;
  if (status === 'loading')
    return (
      <View style={styles.frame}>
        <View style={styles.column}>
          <Skeleton bones={BONES.form} label="Loading" />
        </View>
      </View>
    );
  return <>{children}</>;
}

// The session is read from the device in a moment; a narrow centred column of shapes stands in for any screen.
const styles = StyleSheet.create({
  frame: { flex: 1, alignItems: 'center', backgroundColor: color.frame, padding: space.xl },
  column: { width: '100%', maxWidth: 480, marginTop: space.xxxl },
});
