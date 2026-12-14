import { useLocalSearchParams } from 'expo-router';
import { LibraryScreen } from '../src/library/LibraryScreen';
import { SavedScreen } from '../src/library/saved/SavedScreen';
import { SignedInOnly } from '../src/onboarding/SignedInOnly';

/**
 * The Library tab: the doctor's textbook by its parts, with where they stand in each (R1-36, at full-book scale R1-63),
 * and Library › Saved (`?view=saved`, R1-144).
 */
export default function Library() {
  const { view } = useLocalSearchParams<{ view?: string }>();
  return <SignedInOnly shell={{ kind: 'app', tab: 'library' }}>{view === 'saved' ? <SavedScreen /> : <LibraryScreen />}</SignedInOnly>;
}
