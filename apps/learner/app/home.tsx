import { HomeScaffold } from '../src/home/HomeScaffold';
import { SignedInOnly } from '../src/onboarding/SignedInOnly';

/** Where a doctor with a finished setup lands. SCAFFOLDING: the taster (R1-05) and Today (R1-06) replace it. */
export default function Home() {
  return (
    <SignedInOnly>
      <HomeScaffold />
    </SignedInOnly>
  );
}
