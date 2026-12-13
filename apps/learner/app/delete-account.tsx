import { Redirect } from 'expo-router';
import { DeleteAccountScreen } from '../src/me/deletion/DeleteAccountScreen';
import { SignedInOnly } from '../src/onboarding/SignedInOnly';
import { useSession } from '../src/session/context';
import { setAfterSignIn } from '../src/sign-in/pending';

/**
 * Me → Delete my account (D-55, ADR-0019). Signed out (the web address Google Play asks for), it goes to sign-in and
 * comes back here.
 */
export default function DeleteAccountRoute() {
  const { status } = useSession();
  if (status === 'signedOut') {
    setAfterSignIn('/delete-account');
    return <Redirect href="/sign-in" />;
  }
  return (
    <SignedInOnly>
      <DeleteAccountScreen />
    </SignedInOnly>
  );
}
