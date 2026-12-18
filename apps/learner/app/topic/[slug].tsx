import { useLocalSearchParams } from 'expo-router';
import { SignedInOnly } from '../../src/onboarding/SignedInOnly';
import { TopicReader } from '../../src/reader/TopicReader';

/** A topic's note (spine steps 8 and 11); `?at=` opens it at a recall card's source (R1-07); `?listen=1` starts Listen at the stored place (Today's "Resume listening", R1-163), `?listen=read` opens there with no voice ("Read instead"). Signed-in doctors only; the server decides what they may read. */
export default function Topic() {
  const { slug, at, listen } = useLocalSearchParams<{ slug: string; at?: string; listen?: string }>();
  return (
    <SignedInOnly>
      <TopicReader slug={String(slug ?? '')} at={at ? String(at) : undefined} listen={listen === '1' ? 'play' : listen === 'read' ? 'read' : undefined} />
    </SignedInOnly>
  );
}
