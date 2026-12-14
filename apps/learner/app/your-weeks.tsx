import { YourWeeksScreen } from '../src/me/weeks/YourWeeksScreen';
import { SignedInOnly } from '../src/onboarding/SignedInOnly';

/** Me → Your weeks: the days set to other minutes and what is read first, each with its Clear (D-53, D-67). */
export default function YourWeeksRoute() {
  return (
    <SignedInOnly>
      <YourWeeksScreen />
    </SignedInOnly>
  );
}
