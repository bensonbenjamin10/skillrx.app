import { PartScreen } from '../../../src/library/book/PartScreen';
import { SignedInOnly } from '../../../src/onboarding/SignedInOnly';

/** A part of the doctor's textbook (/library/part/5?show=to-read&hy=1&short=1; R1-63, R1-264). */
export default function LibraryPart() {
  return (
    <SignedInOnly shell={{ kind: 'app', tab: 'library' }}>
      <PartScreen />
    </SignedInOnly>
  );
}
