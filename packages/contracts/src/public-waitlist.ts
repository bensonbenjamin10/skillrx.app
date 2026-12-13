import { z } from 'zod';

/**
 * "Tell me when it opens" (ADR-0022; docs/domains/engagement.md, "The website's waitlist"): a visitor on the public
 * website leaves an Indian mobile number for a specialty whose notes are not live yet, and SkillRx sends one WhatsApp
 * message when that specialty opens, then forgets the number. Sent only by the website's server, with its key
 * (`WEBSITE_KEY_HEADER`), like the Ask Rx demo. Every answer is the same whether the number was new, already listed or
 * not listed at all, so the route never says whose number is on the list.
 */

/** An Indian mobile number in E.164 (+91 and ten digits starting 6 to 9): WhatsApp is how the one message goes. */
export const WaitlistPhone = z.string().regex(/^\+91[6-9]\d{9}$/, 'an Indian mobile number, like +919812345678');

const Address = z.union([z.ipv4(), z.ipv6()]);

/**
 * The date of the consent line's wording the visitor ticked (the site's copy names it), kept with the number so what
 * they agreed to can be shown later. A new wording gets a new date; the server keeps whatever date the site sends.
 */
export const WaitlistConsentVersion = z.iso.date();

/**
 * `specialtyId`: a specialty the catalogue offers (anything else is VALIDATION_FAILED); the site shows the form only for one whose notes are not live yet.
 * `consent` must be true: the visitor ticked "Send me one WhatsApp message when it opens" themselves, in the wording
 * of `consentVersion`. `ip` is the
 * visitor's address as the site's trusted proxy hop wrote it; without it nothing is kept (RATE_LIMITED).
 */
export const WaitlistJoinBody = z.strictObject({
  phone: WaitlistPhone,
  specialtyId: z.string().regex(/^[a-z0-9-]{1,40}$/, 'a lower-case id'),
  consent: z.literal(true),
  consentVersion: WaitlistConsentVersion,
  ip: Address.optional(),
});
export type WaitlistJoinBody = z.infer<typeof WaitlistJoinBody>;

/** Takes a number off every list it is on. Owners leave the way they joined: by typing their number on the site. */
export const WaitlistLeaveBody = z.strictObject({ phone: WaitlistPhone, ip: Address.optional() });
export type WaitlistLeaveBody = z.infer<typeof WaitlistLeaveBody>;

/** The same answer for a new number, a number already on the list, and (for `left`) a number never on it. */
export const WaitlistResponse = z.object({ state: z.enum(['listed', 'left']) });
export type WaitlistResponse = z.infer<typeof WaitlistResponse>;
