import { SignedInOnly } from '../src/onboarding/SignedInOnly';
import { RecallScreen } from '../src/recall/RecallScreen';

/** Daily recall (spine step 10, R1-07): opened from Today's session, or from the limit sheet. Never metered. */
export default function Recall() {
  return (
    <SignedInOnly>
      <RecallScreen />
    </SignedInOnly>
  );
}
