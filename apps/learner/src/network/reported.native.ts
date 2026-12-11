/**
 * Phone and tablet: no network library in release 1 (status.native.ts infers offline from the app's own calls), so a
 * SkillRx outage cannot be told from no network and the app never states "offline" as fact.
 */
export const DEVICE_REPORTS_NETWORK = false;
