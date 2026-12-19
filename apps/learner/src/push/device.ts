import type { PushAccess } from './port';

/**
 * The web's notifications: none in release 1. There is no push service on the web yet (no service worker or VAPID
 * keys), so the browser's prompt would ask for something Rx cannot use; reminders reach a web doctor on WhatsApp.
 */
export const push: PushAccess = {
  supported: false,
  ask: () => Promise.resolve({ status: 'unavailable', device: null }),
  permission: () => Promise.resolve('unavailable'),
  current: () => Promise.resolve(null),
  onOpen: () => () => undefined,
  openSettings: null,
};
