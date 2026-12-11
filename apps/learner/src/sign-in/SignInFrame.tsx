import { Screen, useLayout } from '@skillrx/ui';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { FrameTop } from '../onboarding/FrameTop';
import { SetupAside } from '../onboarding/SetupAside';

/**
 * The frame both sign-in steps share (boards "Your WhatsApp number", "Sign in (tablet)", "Sign in (web)"): phone edge
 * to edge; tablet a white card under a brand row; web the dark side panel beside it. The one ← at the top left at every
 * size (round 2, A01).
 */
export function SignInFrame({ children, holdBack = false }: { children: ReactNode; holdBack?: boolean }) {
  const { layoutClass } = useLayout('form', true);
  // While a code is being checked (and the doctor's step loaded), Back would land a signed-in doctor on Welcome.
  const back = () => {
    if (holdBack) return;
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };
  return (
    <Screen kind="form" card aside={<SetupAside current={null} />}>
      <FrameTop onBack={back} backDisabled={holdBack} />
      {layoutClass === 'desktop' ? <View style={styles.desktopTop} /> : null}
      {children}
    </Screen>
  );
}

const styles = StyleSheet.create({ desktopTop: { height: 28 } });
