import { useLocalSearchParams } from 'expo-router';
import { FirstWinScreen } from '../../src/first-win/FirstWinScreen';
import { SignedInOnly } from '../../src/onboarding/SignedInOnly';

/** Spine step 9: after the first topic a doctor finishes, over the opening's notes (ADR-0042). */
export default function FirstWin() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  return (
    <SignedInOnly shell={{ kind: 'welcome' }}>
      <FirstWinScreen slug={String(slug ?? '')} />
    </SignedInOnly>
  );
}
