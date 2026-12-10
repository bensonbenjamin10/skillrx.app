import { useLocalSearchParams } from 'expo-router';
import { SignedInOnly } from '../../src/onboarding/SignedInOnly';
import { TopicReader } from '../../src/reader/TopicReader';

/** A topic's note (spine steps 8 and 11). Signed-in doctors only; the server decides what they may read. */
export default function Topic() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  return (
    <SignedInOnly>
      <TopicReader slug={String(slug ?? '')} />
    </SignedInOnly>
  );
}
