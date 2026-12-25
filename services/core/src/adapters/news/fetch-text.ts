import { RemoteFileFailure } from '../../modules/content';
import { askPublic, FetchRemoteFiles } from '../web/remote-files.adapter';

/** Reads one public https page or file, at most `maxBytes`. Throws when it cannot. Tests and scripts pass their own. */
export type ReadPublic = (url: string, maxBytes: number) => Promise<Uint8Array>;

const files = new FetchRemoteFiles(askPublic({ headers: { 'user-agent': 'Mozilla/5.0 (compatible; medical-updates-reader/1.0)', accept: 'text/html,application/pdf,application/json,application/xml,text/xml,*/*;q=0.5', 'accept-encoding': 'identity' } }));

/** The same guard as the media import (ADR-0024): https, public addresses only, redirects by hand. */
export const readPublic: ReadPublic = (url, maxBytes) => {
  if (!URL.canParse(url)) throw new RemoteFileFailure('REMOTE_REFUSED', 'not an address');
  return files.fetch(new URL(url), { maxBytes, refuse: (u) => (u.protocol === 'https:' && !u.username && !u.password ? null : 'an original is read over https') });
};

export const textOf = (bytes: Uint8Array): string => new TextDecoder('utf-8').decode(bytes);
