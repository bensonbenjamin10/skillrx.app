import { useLocalSearchParams } from 'expo-router';
import { SignedInOnly } from '../../src/onboarding/SignedInOnly';
import { TopicReader } from '../../src/reader/TopicReader';

/** A topic's note (spine steps 8 and 11); `?at=` opens it at a recall card's source (R1-07). Signed-in doctors only; the server decides what they may read. */
export default function Topic() {
  const { slug, at } = useLocalSearchParams<{ slug: string; at?: string }>();
  return (
    <SignedInOnly>
      <TopicReader slug={String(slug ?? '')} at={at ? String(at) : undefined} />
    </SignedInOnly>
  );
}
