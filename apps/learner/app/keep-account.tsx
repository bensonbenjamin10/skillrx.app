import { KeepAccountScreen } from '../src/me/deletion/KeepAccountScreen';
import { SignedInOnly } from '../src/onboarding/SignedInOnly';

/** Signed in again while a request to delete the account stands: keep it, or sign out (the only screen that opens). */
export default function KeepAccountRoute() {
  return (
    <SignedInOnly held>
      <KeepAccountScreen />
    </SignedInOnly>
  );
}
