import type { AppNav } from '@skillrx/ui';
import { useAppLayout, useKeyboardUp } from '@skillrx/ui';
import { router } from 'expo-router';
import { type ReactNode, useEffect, useState } from 'react';
import { useTabBack } from '../library/useTabBack';
import { useSession } from '../session/context';
import { lastLoad } from '../states/lastLoad';
import { useAppChrome } from '../today/useAppChrome';
import type { TodayData } from '../today/useToday';

/** The doctor's name for Me's menu: as Today last showed it, else asked once. Until then the menu says "Your account". */
function useMyName(ask: boolean): string | null {
  const { client, doctor } = useSession();
  const [name, setName] = useState(() => lastLoad<TodayData>('today', doctor?.id)?.name ?? null);
  useEffect(() => {
    if (!ask || name) return;
    let live = true;
    client.identity.me().then((me) => live && setName(me.displayName), () => undefined);
    return () => {
      live = false;
    };
  }, [ask, client]);
  return name;
}

/**
 * Search as a phone's tab (ADR-0036): the bar under it with Search marked, hidden while the keyboard is up, Me's menu
 * and the sheets it opens, and Android's Back going to Today as from any tab. Opened over the Library (Find's "See all"
 * and "Ask Rx"), Back returns there. Where the island shows, Search stays the island's door: a page with no navigation of
 * its own (ADR-0032). `onSwitched` once a goal is switched, `onSubscribed` once a plan is bought.
 */
export function useSearchTab(onSwitched: () => void, onSubscribed: () => void): { tab: boolean; nav: (kind: AppNav) => ReactNode; sheets: ReactNode; banner: ReactNode; leave: () => void } {
  const tab = useAppLayout().nav === 'bar';
  const keyboard = useKeyboardUp();
  const chrome = useAppChrome('search', useMyName(tab), onSwitched, onSubscribed);
  const [over] = useState(() => router.canGoBack());
  useTabBack(tab && !over);
  return {
    tab,
    nav: (kind) => (tab && !keyboard ? chrome.nav(kind) : null),
    sheets: chrome.sheets,
    banner: chrome.banner,
    leave: () => (router.canGoBack() ? router.back() : router.replace(tab ? '/today' : '/library')),
  };
}
