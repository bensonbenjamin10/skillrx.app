import { usePanelFits, useSheetLayout } from '@skillrx/ui';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { SignedInOnly } from '../src/onboarding/SignedInOnly';
import { PlanWithRxScreen } from '../src/path/plan/PlanWithRxScreen';
import { startOf, startParams, type StartQuery } from '../src/path/plan/start';

/**
 * Plan with Rx: `/plan-with-rx` (Path's "Change this"), `?from=&to=` (a day row's Change), `?first=1` (Read first's).
 * Where a panel fits beside the page (a landscape tablet, the web), or a sheet over it (an upright tablet, P6), it opens on the Path instead (boards PlanTablet,
 * PlanWeb), marked `back` so that closing it with nothing changed returns her to where she started.
 */
export default function PlanWithRxRoute() {
  const q = useLocalSearchParams<StartQuery>();
  const start = startOf(q);
  // Beside the Path, or over it on an upright tablet (P6): the Path holds the flow.
  const beside = usePanelFits();
  const sheet = useSheetLayout();
  const onPath = beside || sheet.kind !== 'sheet';
  if (onPath) return <Redirect href={{ pathname: '/path', params: { ...startParams(start), back: '1' } }} />;
  return (
    <SignedInOnly>
      <PlanWithRxScreen start={start} />
    </SignedInOnly>
  );
}
