import { headers } from 'next/headers';
import { waitlistPost } from '../../../src/waitlist/route';

export const dynamic = 'force-dynamic';

/** "Take my number off", for its page's own script (ADR-0022). Off unless SKILLRX_WAITLIST=on. */
export async function POST(req: Request) {
  return waitlistPost(req, await headers(), 'leave');
}
