import { color, space } from '@skillrx/tokens';
import { BONES, Skeleton, useLayout } from '@skillrx/ui';
import { Redirect } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useHoldRead } from '../me/deletion/useHold';
import { MOOD } from '../open/moods';
import { OpenFrame } from '../open/OpenFrame';
import { useSession } from '../session/context';
import { Unreachable, type UnreachableShell } from '../states/Unreachable';

/**
 * Onboarding and home are for a signed-in doctor; a signed-out visitor goes to Welcome. Loading shows shapes, not a
 * spinner; no answer from SkillRx shows the offline state in place. `held`: the one screen a doctor with an open request
 * to delete their account may see (every other one sends them there).
 */
export function SignedInOnly({ children, shell, held }: { children: ReactNode; shell?: UnreachableShell; held?: boolean }) {
  const { status } = useSession();
  // A doctor who asked to delete their account sees only "Keep your account?" until they keep it or sign out (D-55,
  // rule 8). Not read yet in this run: shapes until it is (never the screen first and then a jump); no answer: the
  // screen goes on (its own load says what is wrong).
  const { hold, failed } = useHoldRead();
  // The column's width and gutters come from the layout seam (a form's), never a width of its own.
  const { gutter, contentWidth } = useLayout('form');
  if (status === 'signedOut') return <Redirect href="/" />;
  // SkillRx did not answer: stay here with the offline state, never Welcome (a signed-in doctor is not sent away).
  if (status === 'unreachable') return <Unreachable shell={shell} />;
  if (hold && !held) return <Redirect href="/keep-account" />;
  if (status === 'loading' || (hold === undefined && !failed)) {
    // Over the opening's notes there is only the scene and the mark until then.
    if (shell?.kind === 'welcome') return <OpenFrame mood={MOOD.signIn} />;
    return (
      <View style={[styles.frame, { paddingHorizontal: gutter }]}>
        <View style={[styles.column, { width: contentWidth }]}>
          <Skeleton bones={BONES.form} label="Loading" />
        </View>
      </View>
    );
  }
  return <>{children}</>;
}

// The session is read from the device in a moment; a form-width centred column of shapes stands in for any screen.
const styles = StyleSheet.create({
  frame: { flex: 1, alignItems: 'center', backgroundColor: color.frame, paddingVertical: space.xl },
  column: { marginTop: space.xxxl },
});
