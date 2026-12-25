import { MeScreen } from '../src/me/page/MeScreen';
import { SignedInOnly } from '../src/onboarding/SignedInOnly';

/** Me (ADR-0042 point 6): where she stands, what she kept, and her settings. */
export default function Me() {
  return (
    <SignedInOnly shell={{ kind: 'app', tab: 'me' }}>
      <MeScreen />
    </SignedInOnly>
  );
}
