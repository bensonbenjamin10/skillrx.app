import { SignedInOnly } from '../src/onboarding/SignedInOnly';
import { TodayScreen } from '../src/today/TodayScreen';

/** Spine step 10: where a doctor with a finished setup lands every day. */
export default function Today() {
  return (
    <SignedInOnly shell={{ kind: 'app' }}>
      <TodayScreen />
    </SignedInOnly>
  );
}
