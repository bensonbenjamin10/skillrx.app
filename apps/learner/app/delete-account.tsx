import { Redirect } from 'expo-router';
import { useRef } from 'react';
import { DeleteAccountScreen } from '../src/me/deletion/DeleteAccountScreen';
import { SignedInOnly } from '../src/onboarding/SignedInOnly';
import { useSession } from '../src/session/context';
import { setAfterSignIn } from '../src/sign-in/pending';

/**
 * Me → Delete my account (D-55, ADR-0019). Arriving signed out (the web address Google Play asks for), it goes to
 * sign-in and comes back here. A session that ends while the screen is open (asked already, gone, or signed out
 * elsewhere) goes to Welcome like any other sign-out, and never asks the next sign-in to come back here.
 */
export default function DeleteAccountRoute() {
  const { status } = useSession();
  const seenSignedIn = useRef(false);
  if (status === 'signedIn') seenSignedIn.current = true;
  if (status === 'signedOut' && !seenSignedIn.current) {
    setAfterSignIn('/delete-account');
    return <Redirect href="/sign-in" />;
  }
  return (
    <SignedInOnly>
      <DeleteAccountScreen />
    </SignedInOnly>
  );
}
