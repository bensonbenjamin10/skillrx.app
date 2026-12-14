import { AdLabel } from '@skillrx/contracts';
import Constants from 'expo-constants';

/**
 * The app's version as the proof of her choice keeps it: only a label the server takes (letters, digits and `. + _ -`,
 * 40 at most), else "unknown". A label that does not fit would refuse the whole sign-in ("1.4.0 (52)" has a space).
 */
export const appLabel = (version: string | null | undefined): string => {
  const v = (version ?? '').trim();
  return AdLabel.safeParse(v).success ? v : 'unknown';
};

/** The app's own version (app.json), sent with the sign-in choice and with Me's switch. */
export const APP_VERSION: string = appLabel(Constants.expoConfig?.version);
