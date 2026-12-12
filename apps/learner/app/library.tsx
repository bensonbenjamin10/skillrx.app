import { LibraryScreen } from '../src/library/LibraryScreen';
import { SignedInOnly } from '../src/onboarding/SignedInOnly';

/** The Library tab: the doctor's textbook as its live notes, with where they stand in each (R1-36). */
export default function Library() {
  return (
    <SignedInOnly shell={{ kind: 'app', tab: 'library' }}>
      <LibraryScreen />
    </SignedInOnly>
  );
}
