import type { ConsentChoice } from '../consent';
import { CookieBanner } from './CookieBanner';
import { CookieChoices } from './CookieChoices';

/** The banner for a visitor who has not chosen, and the Cookie choices panel on every page (shown only when ad measurement is on). */
export function Consent({ choice, privacy }: { choice: ConsentChoice | null; privacy: string }) {
  return (
    <>
      {choice === null && <CookieBanner privacy={privacy} />}
      <CookieChoices privacy={privacy} />
    </>
  );
}
