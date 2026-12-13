import { Linking, Platform } from 'react-native';

/** The store's own subscriptions page, for the store this device uses. The web has none to open. */
const PAGES = {
  ios: 'https://apps.apple.com/account/subscriptions',
  android: 'https://play.google.com/store/account/subscriptions',
} as const;

/** "Manage subscription ›" is offered only where a store page can open: on a phone or tablet. */
export const canManageSubscription = (): boolean => Platform.OS === 'ios' || Platform.OS === 'android';

export function openManageSubscription(): void {
  const page = Platform.OS === 'ios' ? PAGES.ios : Platform.OS === 'android' ? PAGES.android : null;
  if (page) void Linking.openURL(page).catch(() => undefined);
}
