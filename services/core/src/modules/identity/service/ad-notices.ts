import { createHash } from 'node:crypto';
import { AD_NOTICES, adNoticeText, type AdEvent, type AdSurface } from '@skillrx/contracts';

const hashes = new Map<string, string>();

/**
 * The SHA-256 (hex) of a notice version's words on one surface (contracts' AD_NOTICES), or null for a version this
 * server does not hold. It is what the history keeps beside her choice: the words under a version never change, so
 * the hash names exactly what she was shown.
 */
export function noticeHash(version: string, surface: AdSurface): string | null {
  const notice = Object.hasOwn(AD_NOTICES, version) ? AD_NOTICES[version]! : null;
  if (!notice) return null;
  const key = `${version}:${surface}`;
  let hash = hashes.get(key);
  if (!hash) hashes.set(key, (hash = createHash('sha256').update(adNoticeText(notice, surface), 'utf8').digest('hex')));
  return hash;
}

/** The events a notice version's words name; none for a version this server does not hold. */
export const noticeEvents = (version: string | null): readonly AdEvent[] => (version !== null && Object.hasOwn(AD_NOTICES, version) ? AD_NOTICES[version]!.events : []);
