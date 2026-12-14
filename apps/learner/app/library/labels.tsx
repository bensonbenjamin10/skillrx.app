import { YourLabelsScreen } from '../../src/library/saved/labels/YourLabelsScreen';
import { SignedInOnly } from '../../src/onboarding/SignedInOnly';

/** Library › Saved → Edit labels: rename, recolour, add and delete the doctor's labels (board SavedLabelsPhone). */
export default function YourLabelsRoute() {
  return (
    <SignedInOnly>
      <YourLabelsScreen />
    </SignedInOnly>
  );
}
