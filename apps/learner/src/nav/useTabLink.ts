import { router, useNavigation } from 'expo-router';
import { useCallback } from 'react';
import { Platform } from 'react-native';
import { tabMove } from './tabMove';

/** What a click on a link carries, as far as this needs it. */
interface LinkClick {
  metaKey?: boolean;
  altKey?: boolean;
  ctrlKey?: boolean;
  shiftKey?: boolean;
  button?: number | null;
  preventDefault: () => void;
}

/** The tabs that are pages. */
export type TabHref = '/today' | '/library' | '/search' | '/me';

/**
 * How a tab's link moves on the web. The tabs are pages of the root stack, so a plain link would either replace the
 * page (and Back would leave SkillRx) or pile a new copy of the tab on the stack with every click. So: a tab that is
 * not behind this page is pushed, a history entry like any link; a tab that is already behind it is gone back to
 * (the browser goes back that far, so a second Back then leaves that page as it would have before the visit). Back
 * after opening a tab therefore returns to the page before, and no tab is ever mounted twice. A click with a modifier
 * key, or not the main button, is left to the browser (open in a new tab), on the current tab too.
 */
export function useTabLink(): (tab: string, href: TabHref, e: LinkClick) => void {
  const navigation = useNavigation();
  return useCallback(
    (tab, href, e) => {
      if (e.metaKey || e.altKey || e.ctrlKey || e.shiftKey || (e.button != null && e.button !== 0)) return;
      e.preventDefault();
      const routes = navigation.getState()?.routes ?? [];
      // Already the page in front (the tab you are on, or a second click before the first has drawn): nothing to do.
      if (routes[routes.length - 1]?.name === tab) return;
      const behind = routes.slice(0, -1).some((r) => r.name === tab);
      if (behind) router.dismissTo(href);
      else router.push(href);
    },
    [navigation],
  );
}

/**
 * Opens a tab, from the tab bar or a button on a page ("Open the Library"). On the web it moves as the tab's own link
 * would. In the apps the tab replaces the page and whatever is behind it, unless it is itself behind (`tabMove`).
 */
export function useOpenTab(): (tab: string, href: TabHref) => void {
  const toTab = useTabLink();
  const navigation = useNavigation();
  return useCallback(
    (tab, href) => {
      if (Platform.OS === 'web') return toTab(tab, href, { preventDefault: () => undefined });
      const move = tabMove((navigation.getState()?.routes ?? []).map((r) => r.name), tab);
      if (move === 'stay') return;
      if (move === 'back') return router.dismissTo(href);
      if (move === 'clear') router.dismissAll();
      router.replace(href);
    },
    [toTab, navigation],
  );
}
