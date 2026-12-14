/**
 * Listen is off unless the build sets `EXPO_PUBLIC_LISTEN=1` (PR 194 review M4): staging sets it. Listening counts on the
 * meter from the app since R1-162 (listen beats), so production may set it once that merges and R1-25 P2b's gate passes. Read once at build time, as every
 * `EXPO_PUBLIC_` value is.
 */
export const LISTEN_ON = process.env.EXPO_PUBLIC_LISTEN === '1';
