import { WaitlistJoinBody, WaitlistLeaveBody } from '@skillrx/contracts';
import { readConfig } from '../config';
import { clientIp, readJson, sameSite } from '../demo-request';
import { WAITLIST_CONSENT_VERSION, type WaitReply } from './reply';
import { waitlistVia } from './source';

const NO_STORE = { 'cache-control': 'no-store', 'x-robots-tag': 'noindex' };

type Api = ReturnType<typeof waitlistVia>;

/**
 * The site's /waitlist and /waitlist/leave (ADR-0022): only the site's own page may send (same rule as the demo), the
 * site adds the key, the consent wording's date and the trusted address, and the browser sends only the number and,
 * to join, the specialty and its own tick. Switched off: 404, as if the route did not exist.
 */
export async function waitlistPost(req: Request, headers: Headers, what: 'join' | 'leave', api?: Api): Promise<Response> {
  const config = readConfig();
  if (!config.waitlist) return new Response(null, { status: 404, headers: NO_STORE });
  if (!sameSite(headers, config.siteUrl)) return Response.json({ error: 'FORBIDDEN' }, { status: 403, headers: NO_STORE });
  const raw = await readJson(req);
  const ip = clientIp(headers, config.clientIpHeader);
  // Without the trusted address the API keeps nothing and would answer as if the network were over its share: say
  // the site is not set up instead, so a missing header never reads as a flood (review M5).
  if (!ip) {
    console.error(`website.waitlist_${what}_failed code=NO_ADDRESS`);
    return Response.json({ kind: 'unavailable' } satisfies WaitReply, { status: 200, headers: NO_STORE });
  }
  const via = api ?? waitlistVia(config.apiUrl, config.websiteKey);
  const reply = await send(raw, what, ip, via);
  return Response.json(reply, { status: reply.kind === 'invalid' ? 400 : 200, headers: NO_STORE });
}

async function send(raw: unknown, what: 'join' | 'leave', ip: string, api: Api): Promise<WaitReply> {
  const fields = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const extra = { ip };
  if (what === 'leave') {
    const body = WaitlistLeaveBody.safeParse({ phone: fields.phone, ...extra });
    return body.success ? api.leave(body.data) : { kind: 'invalid' };
  }
  const body = WaitlistJoinBody.safeParse({
    phone: fields.phone,
    specialtyId: fields.specialtyId,
    consent: fields.consent,
    consentVersion: WAITLIST_CONSENT_VERSION,
    ...extra,
  });
  return body.success ? api.join(body.data) : { kind: 'invalid' };
}
