import { GoalStep } from '../../src/onboarding/GoalStep';
import { SignedInOnly } from '../../src/onboarding/SignedInOnly';

/** Spine steps 5–7: goal, exam date and daily time (boards "Goal", "Onboarding (web)"). */
export default function Goal() {
  return (
    <SignedInOnly shell={{ kind: 'setup', step: 2 }}>
      <GoalStep />
    </SignedInOnly>
  );
}
