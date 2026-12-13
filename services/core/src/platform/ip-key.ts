/**
 * The source key the limits count by. IPv4 as is; IPv6 by its /48, since a subscriber or site may be given a /56 or
 * a /48 and could otherwise rotate through /64s for fresh limits. One key for sign-in's per-phone shares and
 * per-network caps, and for the website demo's share per address (ADR-0021). Trade-off: everyone behind one /48 shares
 * a share, generous numbers absorb that.
 */
export function ipKey(ip: string): string {
  const v4 = /^(?:::ffff:)?(\d{1,3}(?:\.\d{1,3}){3})$/i.exec(ip);
  if (v4) return v4[1]!;
  if (!ip.includes(':')) return ip;
  const [head = '', tail = ''] = ip.toLowerCase().split('::');
  const h = head ? head.split(':') : [];
  const t = tail ? tail.split(':') : [];
  const groups = ip.includes('::') ? [...h, ...Array(Math.max(0, 8 - h.length - t.length)).fill('0'), ...t] : h;
  return `${groups.slice(0, 3).map((g) => g.replace(/^0+(?=.)/, '')).join(':')}::/48`;
}
