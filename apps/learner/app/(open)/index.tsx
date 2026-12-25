import { OpenFrame } from '../../src/open/OpenFrame';
import { MOOD } from '../../src/open/moods';
import { useSession } from '../../src/session/context';
import { Resume } from '../../src/onboarding/Resume';
import { StageScreen } from '../../src/start/StageScreen';
import { Unreachable } from '../../src/states/Unreachable';

/**
 * Spine step 1. Signed out, the opening's first question (ADR-0034, ADR-0042): she sees her plan before she signs up.
 * While the session is read, and for a signed-in doctor on the way to their step, the splash's mark over the notes:
 * nothing turns into a different page when the answer comes.
 */
export default function Start() {
  const { status } = useSession();
  // No answer from SkillRx: whether this doctor is signed in is not known yet, so the offline state, never the opening.
  if (status === 'unreachable') return <Unreachable shell={{ kind: 'welcome' }} />;
  if (status === 'signedOut') return <StageScreen />;
  return status === 'signedIn' ? <Resume /> : <OpenFrame mood={MOOD.signIn} />;
}
