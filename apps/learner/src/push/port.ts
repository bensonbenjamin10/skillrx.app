import type { PushPlatform } from '@skillrx/contracts';

/** What asking for notifications came to. `unavailable`: this device or browser cannot show them at all. */
export interface PushAnswer {
  status: 'granted' | 'denied' | 'unavailable';
  /** The push address for this install, when the platform has a push service we can reach (not the web). */
  device: { platform: PushPlatform; token: string } | null;
}

/**
 * The app's port onto the platform's notifications (ADR-0001 §8: vendors behind a port we own). The native adapter
 * (device.native.ts) wraps expo-notifications; the web one (device.ts) the browser's Notification API.
 */
export interface PushAccess {
  /** False where notifications cannot be shown at all (an old browser): the app does not offer them. */
  readonly supported: boolean;
  /** Asks the doctor, if the platform still may; otherwise reports what they decided before. Never throws. */
  ask(): Promise<PushAnswer>;
  /** Opens the system settings for this app, where the platform has them; null on the web. */
  readonly openSettings: (() => void) | null;
}
