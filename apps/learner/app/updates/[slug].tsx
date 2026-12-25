import { useLocalSearchParams } from 'expo-router';
import { SignedInOnly } from '../../src/onboarding/SignedInOnly';
import { UpdatesScreen } from '../../src/updates/UpdatesScreen';

/** One update (ADR-0038). */
export default function UpdateRoute() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  return (
    <SignedInOnly>
      <UpdatesScreen slug={slug} />
    </SignedInOnly>
  );
}
