// Copied from Alpha `@alpha/content` src/active/package.ts (commit ebf68a9), ported to zod 4: see ./index.ts.
//
// What an active lesson package is made of, beside its documents: the canonical texts its hashes and
// signature are computed over, and the cross-document checks (ADR-0050 §2–3; hand-off 04 §2.3, §2.6).
// Pure: this package also runs on devices, so it imports no crypto; the API hashes and verifies with
// its own (step L2).
import { canonicalJson } from './text';
import { ActiveManifest, ActiveProof, ActiveTutorPack, type ActiveFile } from './schema';

/** The manifest and the tutor pack may each be at most this long as canonical JSON (spec 02 §3.2). */
export const ACTIVE_DOC_MAX_BYTES = 128 * 1024;

const byPath = (a: ActiveFile, b: ActiveFile): number => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0);

/**
 * The text whose sha256 is a package's `contentHash` (04 §2.3): one line per served file, sorted by
 * path, `"<path>\t<bytes>\t<sha256>\n"`. Not the touch bundles' input (`bundleHashInput`), which
 * also binds a document; here the manifest's `tutorSha256` and `proofSha256` bind the documents.
 */
export function activeContentHashInput(files: readonly ActiveFile[]): string {
  return [...files]
    .sort(byPath)
    .map((f) => `${f.path}\t${f.bytes}\t${f.sha256}\n`)
    .join('');
}

/**
 * The exact text the signature covers and `tutorSha256` / `proofSha256` hash: canonical JSON (keys
 * sorted by code unit, no whitespace, UTF-8 without \u escapes for non-ASCII, `undefined` dropped).
 * The content side must produce the same bytes (Python: `json.dumps(v, sort_keys=True,
 * separators=(',', ':'), ensure_ascii=False)`, integers as integers).
 */
export function activeCanonicalText(value: unknown): string {
  return canonicalJson(value);
}

/** The manifest as stored: everything but `files`, which has its own column. */
export function storedManifest(m: ActiveManifest): Omit<ActiveManifest, 'files'> {
  const { files: _files, ...rest } = m;
  return rest;
}

export type ActivePackageCheck =
  | {
      ok: true;
      manifest: ActiveManifest;
      tutor: ActiveTutorPack;
      proof: ActiveProof;
    }
  | {
      ok: false;
      reason: 'too_large' | 'invalid';
      issues: Array<{ path: string; message: string }>;
    };

const tooLarge = (raw: unknown): boolean => new TextEncoder().encode(canonicalJson(raw)).length > ACTIVE_DOC_MAX_BYTES;

/**
 * Parse the three documents of an intent and check them against each other: within the size caps,
 * each strict schema, and every moment and target the tutor pack names is declared in the manifest.
 * Hashes and the signature need crypto and are the API's (step L2).
 */
export function checkActivePackage(rawManifest: unknown, rawTutor: unknown, rawProof: unknown): ActivePackageCheck {
  if (tooLarge(rawManifest))
    return {
      ok: false,
      reason: 'too_large',
      issues: [{ path: 'manifest', message: `over ${ACTIVE_DOC_MAX_BYTES} bytes` }],
    };
  if (tooLarge(rawTutor))
    return {
      ok: false,
      reason: 'too_large',
      issues: [{ path: 'tutor', message: `over ${ACTIVE_DOC_MAX_BYTES} bytes` }],
    };
  const issues: Array<{ path: string; message: string }> = [];
  const parse = <T>(
    name: string,
    r:
      | { success: true; data: T }
      | {
          success: false;
          error: {
            issues: Array<{ path: PropertyKey[]; message: string }>;
          };
        },
  ): T | null => {
    if (r.success) return r.data;
    issues.push(
      ...r.error.issues.slice(0, 20).map((i) => ({
        path: [name, ...i.path.map(String)].join('.'),
        message: i.message,
      })),
    );
    return null;
  };
  const manifest = parse('manifest', ActiveManifest.safeParse(rawManifest));
  const tutor = parse('tutor', ActiveTutorPack.safeParse(rawTutor));
  const proof = parse('proof', ActiveProof.safeParse(rawProof));
  if (!manifest || !tutor || !proof) return { ok: false, reason: 'invalid', issues };
  const moments = new Set(manifest.moments.map((m) => m.id));
  const targets = new Set(manifest.targets.map((t) => t.id));
  for (const [id, m] of Object.entries(tutor.moments)) {
    if (!moments.has(id))
      issues.push({
        path: `tutor.moments.${id}`,
        message: 'moment not declared in the manifest',
      });
    m.targets?.forEach((t, i) => {
      if (!targets.has(t))
        issues.push({
          path: `tutor.moments.${id}.targets.${i}`,
          message: 'target not declared in the manifest',
        });
    });
  }
  if (proof.runtime !== manifest.runtime) issues.push({ path: 'proof.runtime', message: 'not the manifest runtime' });
  return issues.length ? { ok: false, reason: 'invalid', issues } : { ok: true, manifest, tutor, proof };
}
