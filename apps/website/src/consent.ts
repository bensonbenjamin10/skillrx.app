/**
 * A visitor's cookie choice (consent boards, approved by Benson 14 Dec 2026, 00:45 IST).
 *
 * - Nothing is chosen until the visitor presses a button: no choice means "needed only", and the banner shows.
 * - "ads" is the only value that lets Meta's or Google's tags load. Nothing on the site loads one today; a tag loader
 *   added later must call `allowsAds` and listen for CONSENT_EVENT, never read the cookie its own way.
 * - The cookie holds the choice alone, readable by the page so the choice can apply without a reload. It lives 180 days;
 *   the visitor changes it any time from Cookie choices at the foot of every page.
 * - A tag loader added later must, when a visitor turns ads off, delete the cookies its tags set (_fbp, _ga…) and put
 *   Google's consent mode to denied, or "change it any time" is only half true.
 */
export type ConsentChoice = 'needed' | 'ads';

export const CONSENT_COOKIE = 'skillrx_consent';
export const CONSENT_MAX_AGE_S = 180 * 24 * 60 * 60;
/** Fired on window with the new choice, after the visitor chooses in the banner or the panel. */
export const CONSENT_EVENT = 'skillrx:consent';
/** Fired on window by the footer's Cookie choices button to open the panel. */
export const CHOICES_EVENT = 'skillrx:cookie-choices';

export function parseConsent(value: string | undefined | null): ConsentChoice | null {
  return value === 'needed' || value === 'ads' ? value : null;
}

export const allowsAds = (choice: ConsentChoice | null): boolean => choice === 'ads';

/** The cookie as the page writes it (document.cookie). Secure whenever the page is on https. */
export function consentCookie(choice: ConsentChoice, secure: boolean): string {
  return `${CONSENT_COOKIE}=${choice}; Path=/; Max-Age=${CONSENT_MAX_AGE_S}; SameSite=Lax${secure ? '; Secure' : ''}`;
}

/** The choice from a whole Cookie header or document.cookie string. */
export function consentFromCookies(header: string | undefined | null): ConsentChoice | null {
  for (const part of (header ?? '').split(';')) {
    const [k, v] = part.trim().split('=');
    if (k === CONSENT_COOKIE) return parseConsent(v);
  }
  return null;
}

/**
 * Writes the choice in the browser and tells the page, then asks the site's /consent route to write the same cookie
 * from the server (Safari keeps a script-written cookie 7 days at most). If that call fails, the page's own cookie stands.
 */
export function saveConsent(choice: ConsentChoice): void {
  document.cookie = consentCookie(choice, window.location.protocol === 'https:');
  window.dispatchEvent(new CustomEvent<ConsentChoice>(CONSENT_EVENT, { detail: choice }));
  void fetch('/consent', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ choice }), keepalive: true,
  }).catch(() => undefined);
}
