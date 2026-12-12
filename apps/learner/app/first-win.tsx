import { useLocalSearchParams } from 'expo-router';
import { FirstWinScreen } from '../src/first-win/FirstWinScreen';
import { SignedInOnly } from '../src/onboarding/SignedInOnly';

/** Spine step 9: after the first topic a doctor finishes. */
export default function FirstWin() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  return (
    <SignedInOnly shell={{ kind: 'setup', step: 4 }}>
      <FirstWinScreen slug={String(slug ?? '')} />
    </SignedInOnly>
  );
}
