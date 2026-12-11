import { color, space } from '@skillrx/tokens';
import { BONES, Skeleton, useLayout } from '@skillrx/ui';
import { Redirect } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSession } from '../session/context';

/** Onboarding and home are for a signed-in doctor; anyone else goes to Welcome. Loading shows shapes, not a spinner. */
export function SignedInOnly({ children }: { children: ReactNode }) {
  const { status } = useSession();
  // The column's width and gutters come from the layout seam (a form's), never a width of its own.
  const { gutter, contentWidth } = useLayout('form');
  if (status === 'signedOut' || status === 'unreachable') return <Redirect href="/" />;
  if (status === 'loading')
    return (
      <View style={[styles.frame, { paddingHorizontal: gutter }]}>
        <View style={[styles.column, { width: contentWidth }]}>
          <Skeleton bones={BONES.form} label="Loading" />
        </View>
      </View>
    );
  return <>{children}</>;
}

// The session is read from the device in a moment; a form-width centred column of shapes stands in for any screen.
const styles = StyleSheet.create({
  frame: { flex: 1, alignItems: 'center', backgroundColor: color.frame, paddingVertical: space.xl },
  column: { marginTop: space.xxxl },
});
