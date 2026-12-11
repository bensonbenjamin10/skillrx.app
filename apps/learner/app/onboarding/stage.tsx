import { SignedInOnly } from '../../src/onboarding/SignedInOnly';
import { StageStep } from '../../src/onboarding/StageStep';

/** Spine steps 3–4: name and where you stand (board "Where you stand"; web: "Onboarding (web)"). */
export default function Stage() {
  return (
    <SignedInOnly shell={{ kind: 'setup', step: 1 }}>
      <StageStep />
    </SignedInOnly>
  );
}
