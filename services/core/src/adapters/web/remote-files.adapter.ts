import { RemoteFileFailure, type RemoteFiles } from '../../modules/content';

const TIMEOUT_MS = 20_000;
const MAX_REDIRECTS = 3;

/**
 * Fetches an open-licence original over https (Wikimedia Commons, PMC). Redirects are followed by hand, at most three,
 * and only to https hosts the caller allows, so a source cannot bounce the server to an internal address. The body is
 * read up to `maxBytes` and then refused, whatever Content-Length claimed.
 */
export class FetchRemoteFiles implements RemoteFiles {
  constructor(private readonly fetchImpl: typeof fetch = fetch) {}

  async fetch(url: URL, opts: { maxBytes: number; allowHost: (host: string) => boolean; accept?: string }): Promise<Uint8Array> {
    let at = url;
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      if (at.protocol !== 'https:' || !opts.allowHost(at.hostname)) throw new RemoteFileFailure('REMOTE_REFUSED', `${at.hostname} is not an allowed source`);
      let res: Response;
      try {
        res = await this.fetchImpl(at, { redirect: 'manual', headers: { 'user-agent': 'SkillRx-media-import/1.0 (https://skillrx.app; media library import)', accept: opts.accept ?? 'image/*' }, signal: AbortSignal.timeout(TIMEOUT_MS) });
      } catch (e) {
        throw new RemoteFileFailure('REMOTE_UNAVAILABLE', `fetch failed: ${(e as Error).name}`);
      }
      if (res.status >= 300 && res.status < 400) {
        await res.body?.cancel().catch(() => undefined);
        const next = res.headers.get('location');
        if (!next) throw new RemoteFileFailure('REMOTE_REFUSED', `redirect ${res.status} without a location`);
        at = new URL(next, at);
        continue;
      }
      if (res.status >= 500 || res.status === 429) throw new RemoteFileFailure('REMOTE_UNAVAILABLE', `answered ${res.status}`);
      if (!res.ok || !res.body) throw new RemoteFileFailure('REMOTE_REFUSED', `answered ${res.status}`);
      if (Number(res.headers.get('content-length') ?? 0) > opts.maxBytes) throw new RemoteFileFailure('REMOTE_TOO_LARGE', 'larger than allowed');
      try {
        return await readCapped(res.body, opts.maxBytes);
      } catch (e) {
        if (e instanceof RemoteFileFailure) throw e;
        throw new RemoteFileFailure('REMOTE_UNAVAILABLE', `the download broke off: ${(e as Error).name}`);
      }
    }
    throw new RemoteFileFailure('REMOTE_REFUSED', 'too many redirects');
  }
}

async function readCapped(body: ReadableStream<Uint8Array>, max: number): Promise<Uint8Array> {
  const chunks: Uint8Array[] = [];
  let total = 0;
  const reader = body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > max) {
      await reader.cancel();
      throw new RemoteFileFailure('REMOTE_TOO_LARGE', 'larger than allowed');
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}
