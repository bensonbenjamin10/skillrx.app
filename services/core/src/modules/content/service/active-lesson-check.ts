import { createHash, verify } from 'node:crypto';
import {
  ActiveSignature,
  LESSON_MAX_BYTES,
  LESSON_MAX_SECONDS,
  activeCanonicalText,
  activeContentHashInput,
  activeRuntimeSupported,
  checkActivePackage,
  proofIsClean,
} from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import type { CheckedLesson } from '../domain/active-lesson';
import type { PublisherKeys } from './active-lesson-keys';
import { validationFailed } from './issues';

export const sha256Hex = (data: Uint8Array | string): string => createHash('sha256').update(data).digest('hex');

/** The four documents of an export, as fetched (nothing believed yet). */
export interface RawLessonDocs {
  manifest: unknown;
  tutor: unknown;
  proof: unknown;
  signature: unknown;
}

/**
 * Everything a package must prove before any of its files is fetched (Alpha's intent checks, ADR-0050 §3, with our
 * tighter budget, ADR-0008 §5). Signed or nothing: an absent signature, a key we do not hold, or a document changed after
 * signing is refused. Returns the checked package, or throws the first refusal with what to fix.
 */
export function checkLessonExport(raw: RawLessonDocs, keys: PublisherKeys): CheckedLesson {
  if (raw.signature === undefined || raw.signature === null) throw validationFailed([{ path: 'signature.json', message: 'the package is not signed; only signed exports are accepted' }]);
  const signature = ActiveSignature.safeParse(raw.signature);
  if (!signature.success) throw validationFailed([{ path: 'signature.json', message: 'not a signature ({ keyId, alg: ed25519, sig })' }]);

  const docs = checkActivePackage(raw.manifest, raw.tutor, raw.proof);
  if (!docs.ok) throw validationFailed(docs.issues.map((i) => ({ path: i.path, message: i.message })));
  const { manifest, proof } = docs;

  if (!keys.ok)
    throw new AppError('DEPENDENCY_UNAVAILABLE', `Active lessons are not set up on this server: ACTIVE_LESSON_PUBLISHER_KEYS is ${keys.reason === 'unset' ? 'not set' : `invalid (${keys.detail})`}.`);
  const key = keys.keys.get(signature.data.keyId);
  if (!key) throw validationFailed([{ path: 'signature.json', message: `signed with "${signature.data.keyId}", a key this server does not trust` }]);
  const sig = Buffer.from(signature.data.sig, 'base64');
  let good = false;
  try {
    good = sig.length === 64 && verify(null, Buffer.from(activeCanonicalText(raw.manifest), 'utf8'), key, sig);
  } catch {
    good = false;
  }
  if (!good) throw validationFailed([{ path: 'signature.json', message: 'the signature does not match the manifest (changed after signing, or signed with another key)' }]);

  // The tutor and proof hashes are taken over the documents as sent, not zod's output (which may drop a key).
  const issues: Array<{ path: string; message: string }> = [];
  if (sha256Hex(activeContentHashInput(manifest.files)) !== manifest.contentHash) issues.push({ path: 'manifest.contentHash', message: 'does not match the files listed' });
  if (sha256Hex(activeCanonicalText(raw.tutor)) !== manifest.tutorSha256) issues.push({ path: 'tutor.json', message: 'does not match the manifest\'s tutorSha256' });
  if (sha256Hex(activeCanonicalText(raw.proof)) !== manifest.proofSha256) issues.push({ path: 'proof.json', message: 'does not match the manifest\'s proofSha256' });
  if (!activeRuntimeSupported(manifest.runtime)) issues.push({ path: 'manifest.runtime', message: `${manifest.runtime} is not a player this app can run` });
  if (!proofIsClean(proof)) issues.push({ path: 'proof.json', message: 'the content side\'s own checks are not clean (a failed science case, an unfinished or erroring run, or a layout finding)' });
  const bytes = manifest.files.reduce((n, f) => n + f.bytes, 0);
  if (bytes > LESSON_MAX_BYTES) issues.push({ path: 'manifest.files', message: `${(bytes / 1048576).toFixed(1)} MB; a lesson in a note is at most ${LESSON_MAX_BYTES / 1048576} MB` });
  if (manifest.typicalSec > LESSON_MAX_SECONDS) issues.push({ path: 'manifest.typicalSec', message: `a lesson in a note is at most ${LESSON_MAX_SECONDS / 60} minutes` });
  if (issues.length) throw validationFailed(issues);

  // Kept as sent (each passed its strict schema), so what is stored hashes to what was signed.
  return {
    pin: sha256Hex(activeCanonicalText(raw.manifest)),
    manifest: raw.manifest as typeof manifest,
    tutor: raw.tutor as typeof docs.tutor,
    proof: raw.proof as typeof proof,
    signature: signature.data,
    files: manifest.files,
    bytes,
  };
}

/**
 * Whether documents read back from the bucket are still those of this library entry: the manifest is the pinned one
 * (its canonical sha256 is the entry's pin, which lives in the database), for this package, and the tutor pack and proof
 * are the ones it binds. The bucket is not trusted to hold what was signed.
 */
export function docsMatchPin(docs: { manifest: unknown; tutor: unknown; proof: unknown }, pin: string, contentHash: string): boolean {
  const m = docs.manifest as { contentHash?: unknown; tutorSha256?: unknown; proofSha256?: unknown } | null;
  return (
    !!m &&
    sha256Hex(activeCanonicalText(docs.manifest)) === pin &&
    m.contentHash === contentHash &&
    sha256Hex(activeCanonicalText(docs.tutor)) === m.tutorSha256 &&
    sha256Hex(activeCanonicalText(docs.proof)) === m.proofSha256
  );
}
