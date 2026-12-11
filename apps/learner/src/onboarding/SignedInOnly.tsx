import { color, space } from '@skillrx/tokens';
import { BONES, Skeleton, useLayout } from '@skillrx/ui';
import { Redirect } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSession } from '../session/context';
import { Unreachable, type UnreachableShell } from '../states/Unreachable';

/**
 * Onboarding and home are for a signed-in doctor; a signed-out visitor goes to Welcome. Loading shows shapes, not a
 * spinner; no answer from SkillRx shows the offline state in place.
 */
export function SignedInOnly({ children, shell }: { children: ReactNode; shell?: UnreachableShell }) {
  const { status } = useSession();
  // The column's width and gutters come from the layout seam (a form's), never a width of its own.
  const { gutter, contentWidth } = useLayout('form');
  if (status === 'signedOut') return <Redirect href="/" />;
  // SkillRx did not answer: stay here with the offline state, never Welcome (a signed-in doctor is not sent away).
  if (status === 'unreachable') return <Unreachable shell={shell} />;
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
