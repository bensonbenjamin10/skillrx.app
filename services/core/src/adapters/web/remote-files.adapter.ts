import { lookup as dnsLookup, type LookupAddress } from 'node:dns';
import type { IncomingMessage } from 'node:http';
import { request as httpsRequest } from 'node:https';
import { isIP } from 'node:net';
import { RemoteFileFailure, type RemoteFiles } from '../../modules/content';
import { isPublicAddress } from './public-address';

const TIMEOUT_MS = 20_000;
const MAX_REDIRECTS = 3;
const HEADERS = { 'user-agent': 'SkillRx-media-import/1.0 (https://skillrx.app; media library import)', accept: 'image/*', 'accept-encoding': 'identity' };

/** One answer from a source: its status, where it redirects to, the length it claims, and its body. */
export interface RemoteAnswer {
  status: number;
  location: string | null;
  length: number;
  body: AsyncIterable<Uint8Array>;
  /** Lets go of the connection without reading the body. */
  drop(): void;
}
/**
 * Asks one url once, without following redirects; `deadline` ends the request and the reading of its body. Throws
 * `RemoteFileFailure` for an address it will not connect to.
 */
export type AskUrl = (url: URL, deadline: AbortSignal) => Promise<RemoteAnswer>;

type Lookup = (hostname: string, options: object, callback: (err: NodeJS.ErrnoException | null, address?: string | LookupAddress[], family?: number) => void) => void;

/**
 * Resolves a name and hands the connection only addresses `allow` accepts. If any address of the name is refused the
 * whole name is: a name that answers with both a public and a private address is not one to try twice. Because the
 * socket connects to exactly what this returns, a name cannot answer one address for a check and another for the
 * connection (DNS rebinding).
 */
export const guardedLookup = (allow: (address: string) => boolean, resolve: typeof dnsLookup = dnsLookup): Lookup =>
  (hostname, options, callback) => {
    resolve(hostname, { ...options, all: true }, (err, found) => {
      if (err) return callback(err);
      const all = found as LookupAddress[];
      if (!all.length || all.some((a) => !allow(a.address)))
        return callback(Object.assign(new Error(`${hostname} is not a public address`), { code: 'REMOTE_NOT_PUBLIC' }));
      if ((options as { all?: boolean }).all) callback(null, all);
      else callback(null, all[0]!.address, all[0]!.family);
    });
  };

/**
 * Asks over https from a connection of its own, to a public address only (`allow`, default `isPublicAddress`). A url
 * whose host is a literal address is refused before any connection: a picture's source has a name. `request` is
 * node's https request; tests pass plain http to reach a local server. `headers`: another reader than the picture
 * import (the updates' originals, ADR-0038).
 */
export function askPublic(opts: { allow?: (address: string) => boolean; request?: typeof httpsRequest; headers?: Record<string, string> } = {}): AskUrl {
  const lookup = guardedLookup(opts.allow ?? isPublicAddress);
  const request = opts.request ?? httpsRequest;
  return (url, deadline) =>
    new Promise<RemoteAnswer>((resolve, reject) => {
      if (isIP(url.hostname.replace(/^\[|\]$/g, ''))) return reject(new RemoteFileFailure('REMOTE_REFUSED', 'a source is given by its name, not a network address'));
      const req = request(url, { method: 'GET', headers: opts.headers ?? HEADERS, lookup: lookup as never, agent: false, signal: deadline }, (res: IncomingMessage) => {
        const one = (v: string | string[] | undefined): string | null => (Array.isArray(v) ? (v[0] ?? null) : (v ?? null));
        resolve({ status: res.statusCode ?? 0, location: one(res.headers.location), length: Number(one(res.headers['content-length']) ?? 0), body: res, drop: () => res.destroy() });
      });
      req.on('error', (e: NodeJS.ErrnoException) => {
        if (e.code === 'REMOTE_NOT_PUBLIC') reject(new RemoteFileFailure('REMOTE_REFUSED', e.message));
        else if (e.code === 'ENOTFOUND') reject(new RemoteFileFailure('REMOTE_REFUSED', `${url.hostname} was not found`));
        else reject(new RemoteFileFailure('REMOTE_UNAVAILABLE', `fetch failed: ${e.code ?? e.name}`));
      });
      req.end();
    });
}

/**
 * Fetches an original over https from wherever the content head found it (ADR-0024). Redirects are followed by hand,
 * at most three; each hop's url must pass the caller's rule (`refuse`) and connects only to a public address, so a
 * source cannot bounce the server to an internal one. The body is read up to `maxBytes` and then refused, whatever
 * Content-Length claimed. One deadline (20 s) covers the whole fetch: every hop and the body.
 */
export class FetchRemoteFiles implements RemoteFiles {
  constructor(private readonly ask: AskUrl = askPublic()) {}

  async fetch(url: URL, opts: { maxBytes: number; refuse: (url: URL) => string | null }): Promise<Uint8Array> {
    let at = url;
    const deadline = AbortSignal.timeout(TIMEOUT_MS);
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      const problem = opts.refuse(at);
      if (problem) throw new RemoteFileFailure('REMOTE_REFUSED', problem);
      let res: RemoteAnswer;
      try {
        res = await this.ask(at, deadline);
      } catch (e) {
        if (e instanceof RemoteFileFailure) throw e;
        throw new RemoteFileFailure('REMOTE_UNAVAILABLE', `fetch failed: ${(e as Error).name}`);
      }
      if (res.status >= 300 && res.status < 400) {
        res.drop();
        if (!res.location) throw new RemoteFileFailure('REMOTE_REFUSED', `redirect ${res.status} without a location`);
        try {
          at = new URL(res.location, at);
        } catch {
          throw new RemoteFileFailure('REMOTE_REFUSED', `redirect ${res.status} to an address that cannot be read`);
        }
        continue;
      }
      if (res.status < 200 || res.status >= 300 || res.length > opts.maxBytes) {
        res.drop();
        if (res.status >= 500 || res.status === 429) throw new RemoteFileFailure('REMOTE_UNAVAILABLE', `answered ${res.status}`);
        if (res.status < 200 || res.status >= 300) throw new RemoteFileFailure('REMOTE_REFUSED', `answered ${res.status}`);
        throw new RemoteFileFailure('REMOTE_TOO_LARGE', 'larger than allowed');
      }
      try {
        return await readCapped(res, opts.maxBytes);
      } catch (e) {
        if (e instanceof RemoteFileFailure) throw e;
        throw new RemoteFileFailure('REMOTE_UNAVAILABLE', `the download broke off: ${(e as Error).name}`);
      }
    }
    throw new RemoteFileFailure('REMOTE_REFUSED', 'too many redirects');
  }
}

async function readCapped(res: RemoteAnswer, max: number): Promise<Uint8Array> {
  const chunks: Uint8Array[] = [];
  let total = 0;
  for await (const chunk of res.body) {
    total += chunk.byteLength;
    if (total > max) {
      res.drop();
      throw new RemoteFileFailure('REMOTE_TOO_LARGE', 'larger than allowed');
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}
