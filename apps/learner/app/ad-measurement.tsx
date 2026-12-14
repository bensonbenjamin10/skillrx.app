import { AdMeasurementScreen } from '../src/me/ad/AdMeasurementScreen';
import { SignedInOnly } from '../src/onboarding/SignedInOnly';

/** Me → Ad measurement: the switch that turns it off or on again (D-68, D-70). */
export default function AdMeasurementRoute() {
  return (
    <SignedInOnly>
      <AdMeasurementScreen />
    </SignedInOnly>
  );
}
