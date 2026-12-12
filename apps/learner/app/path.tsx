import { SignedInOnly } from '../src/onboarding/SignedInOnly';
import { PathScreen } from '../src/path/PathScreen';

/** The Path tab: the doctor's whole plan, week by week, as the server laid it (R1-37). */
export default function Path() {
  return (
    <SignedInOnly shell={{ kind: 'app', tab: 'path' }}>
      <PathScreen />
    </SignedInOnly>
  );
}
