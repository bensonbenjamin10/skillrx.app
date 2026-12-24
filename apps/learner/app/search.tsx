import { SignedInOnly } from '../src/onboarding/SignedInOnly';
import { SearchScreen } from '../src/search/SearchScreen';

/** Search (R1-148), a phone's third tab (ADR-0036): `?scope=` notes, questions or saved (All when left out). Her words never go in the URL. */
export default function Search() {
  return (
    <SignedInOnly shell={{ kind: 'app', tab: 'search' }}>
      <SearchScreen />
    </SignedInOnly>
  );
}
