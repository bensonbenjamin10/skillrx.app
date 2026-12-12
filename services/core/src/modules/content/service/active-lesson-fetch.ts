import type { ActiveFile } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import type { RawLessonDocs } from './active-lesson-check';
import { sha256Hex } from './active-lesson-check';
import { RemoteFileFailure, type RemoteFiles } from './media-ports';
import { validationFailed } from './issues';

/** Where an export is read from: its folder url, the hosts this server allows (ACTIVE_LESSON_SOURCE_HOSTS), the fetcher. */
export interface LessonSource {
  from: URL;
  hosts: readonly string[];
  remote: RemoteFiles;
}

/** A document is at most 128 KB as canonical JSON (Alpha's cap); as written it may carry whitespace. */
const DOC_MAX_BYTES = 512 * 1024;
/** Files fetched at once: polite to the source, quick enough for ~40 files. */
const CONCURRENCY = 4;

const allowed = (s: LessonSource) => (host: string) => s.hosts.includes(host.toLowerCase());

/**
 * Reads an export folder's four documents (`manifest.json`, `tutor.json`, `proof.json`, `signature.json`). A missing
 * signature is passed on as absent, for the check to refuse by name.
 */
export async function fetchLessonDocs(s: LessonSource): Promise<RawLessonDocs> {
  if (!s.hosts.length) throw new AppError('DEPENDENCY_UNAVAILABLE', 'No host is allowed to send active lessons yet (ACTIVE_LESSON_SOURCE_HOSTS is empty).');
  if (!allowed(s)(s.from.hostname)) throw validationFailed([{ path: 'from', message: `${s.from.hostname} is not an allowed lesson source (${s.hosts.join(', ')})` }]);
  const [manifest, tutor, proof, signature] = await Promise.all(
    ['manifest.json', 'tutor.json', 'proof.json', 'signature.json'].map((name) => readJson(s, name, name === 'signature.json')),
  );
  return { manifest, tutor, proof, signature };
}

async function readJson(s: LessonSource, name: string, optional: boolean): Promise<unknown> {
  let bytes: Uint8Array;
  try {
    bytes = await s.remote.fetch(new URL(name, s.from), { maxBytes: DOC_MAX_BYTES, allowHost: allowed(s), accept: 'application/json' });
  } catch (e) {
    if (optional && e instanceof RemoteFileFailure && e.code === 'REMOTE_REFUSED') return undefined;
    throw failure(e, name);
  }
  try {
    return JSON.parse(Buffer.from(bytes).toString('utf8'));
  } catch {
    throw validationFailed([{ path: name, message: 'not JSON' }]);
  }
}

/**
 * Fetches every served file from `package/<path>` and checks it against the signed manifest (bytes, then sha256) before
 * handing it on. Throws the first file that is missing or differs.
 */
export async function fetchLessonFiles(s: LessonSource, files: readonly ActiveFile[], keep: (file: ActiveFile, bytes: Uint8Array) => Promise<void>): Promise<void> {
  const queue = [...files];
  let failed = false;
  const worker = async (): Promise<void> => {
    for (let file = queue.shift(); file && !failed; file = queue.shift()) {
      let bytes: Uint8Array;
      try {
        bytes = await s.remote.fetch(new URL(`package/${file.path}`, s.from), { maxBytes: file.bytes, allowHost: allowed(s), accept: '*/*' });
      } catch (e) {
        failed = true;
        throw failure(e, `package/${file.path}`);
      }
      if (bytes.byteLength !== file.bytes || sha256Hex(bytes) !== file.sha256) {
        failed = true;
        throw validationFailed([{ path: `package/${file.path}`, message: 'differs from the signed manifest (changed after signing, or a broken copy)' }]);
      }
      await keep(file, bytes).catch((e: unknown) => {
        failed = true;
        throw e;
      });
    }
  };
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, files.length) }, worker));
}

/** A fetch failure as ours: the source down is worth a retry; a missing or oversized file is the export's to fix. */
function failure(e: unknown, path: string): AppError {
  if (!(e instanceof RemoteFileFailure)) return e as AppError;
  log.warn(e.code, 'lesson export fetch failed', { path, error: e.message });
  if (e.code === 'REMOTE_UNAVAILABLE') return new AppError('DEPENDENCY_UNAVAILABLE', 'The lesson source did not answer just now. Try again.');
  if (e.code === 'REMOTE_TOO_LARGE') return validationFailed([{ path, message: 'larger than the signed manifest says' }]);
  return validationFailed([{ path, message: `not found at the source (${e.message})` }]);
}
