import type { AppNav as NavKind } from '@skillrx/ui';
import { useCallback, useState, type ReactNode } from 'react';
import { AppNav, type AppTab } from './AppNav';
import { MeMenu } from './MeMenu';
import { forgetLoads } from '../states/lastLoad';
import { SwitchSheet } from '../switch/SwitchSheet';
import { useSubscribe } from '../checkout/useSubscribe';
import { PlansSheet } from '../meter/PlansSheet';

/**
 * What every tab's page carries around its own content: the navigation with this tab marked, Me's menu, and the goal
 * switch Me opens (spine step 14). `onSwitched` runs once a switch is saved, so the page loads again for the new goal;
 * what the other tabs last showed is forgotten first, so none of them paints the old goal's plan or book. Me's "Your
 * plan" opens the plans (reason browse), which close once a plan is bought or restored.
 */
export function useAppChrome(current: AppTab, name: string | null, onSwitched: () => void): { nav: (kind: NavKind) => ReactNode; sheets: ReactNode; openSwitch: () => void } {
  const [me, setMe] = useState(false);
  const [switching, setSwitching] = useState(false);
  const [plans, setPlans] = useState(false);
  const openSwitch = useCallback(() => setSwitching(true), []);
  const openPlans = useCallback(() => setPlans(true), []);
  const subscribe = useSubscribe(useCallback(() => setPlans(false), []));
  const nav = (kind: NavKind) => <AppNav kind={kind} current={current} onMe={() => setMe(true)} meOpen={me} />;
  const sheets = (
    <>
      <MeMenu open={me} name={name} onClose={() => setMe(false)} onChangeGoal={openSwitch} onPlans={openPlans} />
      <PlansSheet open={plans} reason="browse" meter={null} onClose={() => setPlans(false)} subscribe={subscribe} />
      <SwitchSheet
        open={switching}
        onClose={() => setSwitching(false)}
        onSwitched={() => {
          forgetLoads();
          onSwitched();
        }}
      />
    </>
  );
  return { nav, sheets, openSwitch };
}
