import { useLocalSearchParams } from 'expo-router';
import { SignedInOnly } from '../src/onboarding/SignedInOnly';
import { PlanWithRxScreen } from '../src/path/plan/PlanWithRxScreen';
import type { PlanStart } from '../src/path/plan/usePlanFlow';

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Plan with Rx: `/plan-with-rx` (Path's "Change this"), `?from=&to=` (a day row's Change), `?first=1` (Read first's). */
export default function PlanWithRxRoute() {
  const q = useLocalSearchParams<{ from?: string; to?: string; first?: string }>();
  const start: PlanStart = q.from && q.to && DATE.test(q.from) && DATE.test(q.to) ? { kind: 'row', from: q.from, to: q.to } : q.first ? { kind: 'first' } : { kind: 'days' };
  return (
    <SignedInOnly>
      <PlanWithRxScreen start={start} />
    </SignedInOnly>
  );
}
