import type { PushPlatform } from '@skillrx/contracts';

/** What asking for notifications came to. `unavailable`: this device or browser cannot show them at all. */
export interface PushAnswer {
  status: 'granted' | 'denied' | 'unavailable';
  /** The push address for this install, when the platform has a push service we can reach (not the web). */
  device: { platform: PushPlatform; token: string } | null;
}

/**
 * The app's port onto the platform's notifications (ADR-0001 §8: vendors behind a port we own). The native adapter
 * (device.native.ts) wraps expo-notifications; the web one (device.ts) offers none: there is no push on the web in
 * release 1, so reminders reach a web doctor on WhatsApp.
 */
export interface PushAccess {
  /** False where Rx cannot push to this install (the web): the app offers WhatsApp instead and never asks. */
  readonly supported: boolean;
  /** Asks the doctor, if the platform still may; otherwise reports what they decided before. Never throws. */
  ask(): Promise<PushAnswer>;
  /**
   * What the doctor decided about notifications, without asking: `undetermined` until asked, `unavailable` where
   * the platform has none (the web). Never throws.
   */
  permission(): Promise<'granted' | 'denied' | 'undetermined' | 'unavailable'>;
  /** The push address for this install if the doctor already allowed notifications; never asks. Never throws. */
  current(): Promise<PushAnswer['device']>;
  /**
   * Calls `open` with the app route a tapped notification carries (`data.url`, e.g. "/today") and its message id
   * (`data.m`, or null), including the tap that launched the app. Each notification is handed over once. Returns the
   * unsubscribe.
   */
  onOpen(open: (url: string, message: string | null) => void): () => void;
  /** Opens the system settings for this app, where the platform has them; null on the web. */
  readonly openSettings: (() => void) | null;
}
