import { Linking, Platform } from 'react-native';

export type Store = 'app_store' | 'play_store';

/** The stores' own subscriptions pages. */
const PAGES: Record<Store, string> = {
  app_store: 'https://apps.apple.com/account/subscriptions',
  play_store: 'https://play.google.com/store/account/subscriptions',
};

/** "Manage subscription ›" is offered only on a phone or tablet; the strip on the web has no link (rule 7). */
export const canManageSubscription = (): boolean => Platform.OS === 'ios' || Platform.OS === 'android';

/** Opens the page of the store that bills the plan; a store not known: the one this device uses. */
export function openManageSubscription(store: Store | null): void {
  const page = PAGES[store ?? (Platform.OS === 'ios' ? 'app_store' : 'play_store')];
  void Linking.openURL(page).catch(() => undefined);
}
