import { useAppLayout } from '@skillrx/ui';
import { PartScreen } from '../../../src/library/book/PartScreen';
import { SignedInOnly } from '../../../src/onboarding/SignedInOnly';

/** A part of the doctor's textbook on its own page (/library/part/5?show=to-read&hy=1; R1-63, boards LibPart*). */
export default function LibraryPart() {
  const wide = useAppLayout().layoutClass !== 'phone';
  return (
    <SignedInOnly shell={{ kind: 'app', tab: 'library' }}>
      <PartScreen wide={wide} />
    </SignedInOnly>
  );
}
