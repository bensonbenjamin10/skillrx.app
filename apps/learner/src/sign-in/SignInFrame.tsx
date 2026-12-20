import { Screen } from '@skillrx/ui';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { FrameTop } from '../onboarding/FrameTop';
import { SetupAside } from '../onboarding/SetupAside';

/**
 * The frame both sign-in steps share (boards "Your WhatsApp number", "Sign in (tablet)", "Sign in (web)"): phone edge
 * to edge; tablet a white card under a brand row; web the dark side panel beside it. The one ← at the top left at every
 * size (round 2, A01). The opening's code step keeps her plan in the panel instead (board OP16).
 */
export function SignInFrame({ children, holdBack = false, aside }: { children: ReactNode; holdBack?: boolean; aside?: ReactNode }) {
  // While a code is being checked (and the doctor's step loaded), Back would land a signed-in doctor on Welcome.
  const back = () => {
    if (holdBack) return;
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };
  return (
    <Screen kind="form" card aside={aside ?? <SetupAside current={null} />}>
      <FrameTop onBack={back} backDisabled={holdBack} />
      {children}
    </Screen>
  );
}
