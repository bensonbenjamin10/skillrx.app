import { cookies } from 'next/headers';
import { CONSENT_COOKIE, parseConsent } from '../consent';
import { Consent } from './Consent';

/** Reads the visitor's choice from the request, so the banner is in the first HTML and never pops in. */
export async function ConsentFromRequest({ privacy }: { privacy: string }) {
  const jar = await cookies();
  return <Consent choice={parseConsent(jar.get(CONSENT_COOKIE)?.value)} privacy={privacy} />;
}
