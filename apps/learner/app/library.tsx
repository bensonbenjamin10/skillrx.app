import { LibraryScreen } from '../src/library/LibraryScreen';
import { SignedInOnly } from '../src/onboarding/SignedInOnly';

/** The Library tab: the doctor's textbook by its parts, with where they stand in each (R1-36, at full-book scale R1-63). */
export default function Library() {
  return (
    <SignedInOnly shell={{ kind: 'app', tab: 'library' }}>
      <LibraryScreen />
    </SignedInOnly>
  );
}
