import type { Entitlement, Meter, SwitchBody } from '@skillrx/contracts';
import type { AppNav as NavKind } from '@skillrx/ui';
import { router } from 'expo-router';
import { useCallback, useRef, useState, type ReactNode } from 'react';
import { AppNav, type AppTab } from './AppNav';
import { MeMenu } from './MeMenu';
import { forgetLoads } from '../states/lastLoad';
import { SwitchScreen } from '../switch/SwitchScreen';
import { clearStartDraft } from '../start/draft';
import { SubscribedBanner } from '../checkout/SubscribedBanner';
import { useSubscribe } from '../checkout/useSubscribe';
import { PlansSheet } from '../meter/PlansSheet';

/**
 * What every tab's page carries around its own content: the navigation with this tab marked, Me's menu, and the goal
 * switch Me opens (spine step 14). `onSwitched` runs once a switch is saved, so the page loads again for the new goal;
 * what the other tabs last showed is forgotten first, so none of them paints the old goal's plan or book. Me's "Your
 * plan" opens the plans (reason browse); a plan bought or restored there closes them into the built Subscribed banner
 * (`banner`, for the page's overlay) and runs `onSubscribed`, so the page reads its meter again (review M1). At the daily
 * limit a page opens the same sheet as the limit sheet (`openLimit`, R1-179), with "Back to Today" at its foot.
 */
export function useAppChrome(
  current: AppTab,
  name: string | null,
  onSwitched: () => void,
  onSubscribed?: () => void,
): {
  nav: (kind: NavKind) => ReactNode;
  sheets: ReactNode;
  banner: ReactNode;
  openSwitch: () => void;
  /** Change my goal opened with a change already made (her answers from the opening, ADR-0034 §4). */
  openSwitchWith: (change: SwitchBody) => void;
  openLimit: (meter: Meter, due: number) => void;
} {
  const [me, setMe] = useState(false);
  const [switching, setSwitching] = useState(false);
  const [plans, setPlans] = useState(false);
  const [subscribed, setSubscribed] = useState<Entitlement | null>(null);
  const [switchWith, setSwitchWith] = useState<SwitchBody | undefined>(undefined);
  const openSwitch = useCallback(() => {
    setSwitchWith(undefined);
    setSwitching(true);
  }, []);
  const openSwitchWith = useCallback((change: SwitchBody) => {
    setSwitchWith(change);
    setSwitching(true);
  }, []);
  // At the daily limit the same sheet opens as the limit sheet (R1-179, D-89), with the server's meter and the cards due
  // the page already read (so its first frame is final, review H1); else as the plans.
  const [limit, setLimit] = useState<{ meter: Meter; due: number } | null>(null);
  const openPlans = useCallback(() => {
    setLimit(null);
    setPlans(true);
  }, []);
  const openLimit = useCallback((meter: Meter, due: number) => {
    setLimit({ meter, due });
    setPlans(true);
  }, []);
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
      <PlansSheet
        open={plans}
        reason={limit ? 'limit' : 'browse'}
        meter={limit?.meter ?? null}
        due={limit?.due ?? null}
        onClose={() => setPlans(false)}
        onLeave={limit ? () => {
          setPlans(false);
          router.replace('/today');
        } : undefined}
        subscribe={subscribe}
      />
      <SwitchScreen
        open={switching}
        initial={switchWith}
        onClose={() => setSwitching(false)}
        onSwitched={() => {
          forgetLoads();
          clearStartDraft(); // a saved switch, from any tab, answers "Welcome back" too
          onSwitched();
        }}
      />
    </>
  );
  return { nav, sheets, banner, openSwitch, openSwitchWith, openLimit };
}
