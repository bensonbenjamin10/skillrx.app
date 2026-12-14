import type { Entitlement } from '@skillrx/contracts';
import type { AppNav as NavKind } from '@skillrx/ui';
import { useCallback, useRef, useState, type ReactNode } from 'react';
import { AppNav, type AppTab } from './AppNav';
import { MeMenu } from './MeMenu';
import { forgetLoads } from '../states/lastLoad';
import { SwitchSheet } from '../switch/SwitchSheet';
import { SubscribedBanner } from '../checkout/SubscribedBanner';
import { useSubscribe } from '../checkout/useSubscribe';
import { PlansSheet } from '../meter/PlansSheet';

/**
 * What every tab's page carries around its own content: the navigation with this tab marked, Me's menu, and the goal
 * switch Me opens (spine step 14). `onSwitched` runs once a switch is saved, so the page loads again for the new goal;
 * what the other tabs last showed is forgotten first, so none of them paints the old goal's plan or book. Me's "Your
 * plan" opens the plans (reason browse); a plan bought or restored there closes them into the built Subscribed banner
 * (`banner`, for the page's overlay) and runs `onSubscribed`, so the page reads its meter again (review M1).
 */
export function useAppChrome(
  current: AppTab,
  name: string | null,
  onSwitched: () => void,
  onSubscribed?: () => void,
): { nav: (kind: NavKind) => ReactNode; sheets: ReactNode; banner: ReactNode; openSwitch: () => void } {
  const [me, setMe] = useState(false);
  const [switching, setSwitching] = useState(false);
  const [plans, setPlans] = useState(false);
  const [subscribed, setSubscribed] = useState<Entitlement | null>(null);
  const openSwitch = useCallback(() => setSwitching(true), []);
  const openPlans = useCallback(() => setPlans(true), []);
  const reload = useRef(onSubscribed);
  reload.current = onSubscribed;
  const subscribe = useSubscribe(
    useCallback((e: Entitlement) => {
      setPlans(false);
      setSubscribed(e);
      reload.current?.();
    }, []),
  );
  const seen = useCallback(() => setSubscribed(null), []);
  const nav = (kind: NavKind) => <AppNav kind={kind} current={current} onMe={() => setMe(true)} meOpen={me} />;
  const banner = subscribed ? <SubscribedBanner entitlement={subscribed} onDone={seen} /> : null;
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
  return { nav, sheets, banner, openSwitch };
}
