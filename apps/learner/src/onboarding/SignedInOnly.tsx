import { color } from '@skillrx/tokens';
import { Redirect } from 'expo-router';
import type { ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useSession } from '../session/context';

/** Onboarding and home are for a signed-in doctor; anyone else goes to Welcome. */
export function SignedInOnly({ children }: { children: ReactNode }) {
  const { status } = useSession();
  if (status === 'signedOut' || status === 'unreachable') return <Redirect href="/" />;
  if (status === 'loading')
    return (
      <View style={styles.center}>
        <ActivityIndicator color={color.teal} accessibilityLabel="Loading" />
      </View>
    );
  return <>{children}</>;
}

const styles = StyleSheet.create({ center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: color.frame } });
