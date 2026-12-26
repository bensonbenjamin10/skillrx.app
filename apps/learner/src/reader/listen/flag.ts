/**
 * Listen is off unless the build sets `EXPO_PUBLIC_LISTEN=1` (PR 194 review M4): the web app's Railway service and the
 * `preview` and `production` profiles in `eas.json` set it. Read once at build time, as every `EXPO_PUBLIC_` value is.
 * What a production server still owes Listen is in `docs/domains/content.md`, "Gates before production".
 */
export const LISTEN_ON = process.env.EXPO_PUBLIC_LISTEN === '1';
