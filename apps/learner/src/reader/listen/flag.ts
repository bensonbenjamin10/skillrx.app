/**
 * Listen is off unless the build sets `EXPO_PUBLIC_LISTEN=1` (PR 194 review M4): staging sets it; production stays off
 * until listening counts on the meter from the app (R1-25 P4's app side). Read once at build time, as every
 * `EXPO_PUBLIC_` value is.
 */
export const LISTEN_ON = process.env.EXPO_PUBLIC_LISTEN === '1';
