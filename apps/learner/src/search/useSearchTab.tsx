import type { AppNav } from '@skillrx/ui';
import { useAppLayout, useKeyboardUp } from '@skillrx/ui';
import { router } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { useTabBack } from '../library/useTabBack';
import { useAppChrome } from '../today/useAppChrome';

/**
 * Search as a phone's tab (ADR-0036): the bar under it with Search marked, hidden while the keyboard is up, the sheets
 * a tab opens, and Android's Back going to Today as from any tab. Opened over the Library (Find's "See all"
 * and "Ask Rx"), Back returns there. Where the island shows, Search stays the island's door: a page with no navigation of
 * its own (ADR-0032). `onSwitched` once a goal is switched, `onSubscribed` once a plan is bought.
 */
export function useSearchTab(onSwitched: () => void, onSubscribed: () => void): { tab: boolean; nav: (kind: AppNav) => ReactNode; sheets: ReactNode; banner: ReactNode; leave: () => void } {
  const tab = useAppLayout().nav === 'bar';
  const keyboard = useKeyboardUp();
  const chrome = useAppChrome('search', onSwitched, onSubscribed);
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
