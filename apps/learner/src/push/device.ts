import type { PushAccess, PushAnswer } from './port';

/**
 * The web's notifications: the browser's Notification API, where it exists. There is no push service on the web in
 * release 1, so a yes registers no device; reminders reach a web-only doctor on WhatsApp when they choose it.
 */
const api = (): typeof Notification | null => (typeof Notification === 'undefined' ? null : Notification);

export const push: PushAccess = {
  supported: api() !== null,
  async ask(): Promise<PushAnswer> {
    const n = api();
    if (!n) return { status: 'unavailable', device: null };
    try {
      const p = n.permission === 'default' ? await n.requestPermission() : n.permission;
      return { status: p === 'granted' ? 'granted' : 'denied', device: null };
    } catch {
      return { status: 'denied', device: null };
    }
  },
  openSettings: null,
};
