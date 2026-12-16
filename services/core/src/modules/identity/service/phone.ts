import { indianMobileToE164 } from '@skillrx/contracts';
import { parsePhoneNumberFromString } from 'libphonenumber-js/max';

/**
 * The one place a phone number is judged on the server: canonical E.164 for a valid mobile number, or null. Uses
 * libphonenumber-js (a library with Google's numbering metadata, not a vendor: nothing leaves the process). The full
 * ("max") metadata is needed to tell mobile from fixed-line. Numbers the metadata cannot tell apart (the US and Canada:
 * FIXED_LINE_OR_MOBILE) are allowed; a landline, a toll-free or premium number, or an invalid one is refused, so no
 * code is sent to a number that cannot sign in.
 *
 * The app's `indianMobileToE164` (contracts) checks only the shape (10 digits starting 6 to 9), to stay small in the
 * bundle. Every Indian number this accepts passes it (tested beside this file); a shape-valid number outside a mobile
 * range (+91 612… is a Patna landline) is refused here as VALIDATION_FAILED, and the app shows that message.
 */
export function normalisePhone(e164: string): string | null {
  const p = parsePhoneNumberFromString(e164);
  if (!p?.isValid()) return null;
  const type = p.getType();
  if (type !== 'MOBILE' && type !== 'FIXED_LINE_OR_MOBILE') return null;
  return p.format('E.164');
}

/**
 * A number as an admin types it (any spacing; India's 10 digits, or + or 00 and the country code), as canonical E.164;
 * null when it is not a mobile number. The admin's tools find an account by it (account deletion, plan grants).
 */
export function typedPhoneToE164(typed: string): string | null {
  // With a country code the number starts with + (or 00, as it is dialled); without one it is India's ten digits.
  const t = typed.trim().replace(/^00(?=[1-9])/, '+');
  if (t.length > 24) return null;
  return normalisePhone(t.startsWith('+') ? t.replace(/[\s\-().]/g, '') : (indianMobileToE164(t) ?? ''));
}
