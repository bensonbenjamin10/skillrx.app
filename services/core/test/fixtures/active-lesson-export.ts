import { generateKeyPairSync, sign, type KeyObject } from 'node:crypto';
import { activeCanonicalText, activeContentHashInput } from '@skillrx/contracts';
import { sha256Hex } from '../../src/modules/content/service/active-lesson-check';
import { RemoteFileFailure, type RemoteFiles } from '../../src/modules/content/service/media-ports';

// TEST-ONLY. A synthetic active lesson export (ADR-0008 §6), signed with an Ed25519 key made in the test run: no lesson
// content, and no private key is ever written anywhere. Shaped as the content side's export folder.

export const FROM = 'https://lessons.example.org/ie-01/';

/** A test-only Ed25519 key; the private half lives in memory for this run only. */
export function testKey(keyId = 'test-key'): { keyId: string; privateKey: KeyObject; env: string } {
  const { privateKey, publicKey } = generateKeyPairSync('ed25519');
  const raw = publicKey.export({ format: 'der', type: 'spki' }).subarray(12).toString('base64');
  return { keyId, privateKey, env: JSON.stringify({ [keyId]: raw }) };
}

export const files = (seed = 'a') =>
  new Map<string, Buffer>([
    ['index.html', Buffer.from('<!doctype html><html><head><meta charset="utf-8"></head><body><script src="lesson.js"></script></body></html>\n')],
    ['lesson.js', Buffer.from(`// test-only ${seed}\n`)],
    ['audio/l1.mp3', Buffer.from(`ID3 synthetic ${seed} `.repeat(64))],
  ]);
export const tutor = { format: 1, concept: 'A test concept.', level: 'Test only', facts: ['A fact.'], misconceptions: [], moments: { 'try-it': { goal: 'Turn the dial.', answer: 'Two turns.' } } };
export const proof = {
  builtAt: '2026-12-12T10:00:00+05:30',
  runtime: 'player@3.0.0',
  scienceCheck: { script: 'check_test.js', cases: 1, failed: 0 },
  students: { views: ['phone'], types: ['quick'], runs: 1, finished: 1, errors: 0, layoutFindings: 0 },
  fps: { medianFps: 60, framesOver50ms: 0, device: 'test' },
  voice: { lines: 1, voice: 'test', model: 'test' },
};

/** An export folder as the content side writes it: documents, signature, package/ files, by url. */
export function exportOf(key: ReturnType<typeof testKey>, opts: { edit?: (m: Record<string, unknown>) => void; afterSign?: (m: Record<string, unknown>) => void; seed?: string } = {}) {
  const pkg = files(opts.seed);
  const declared = [...pkg].map(([path, data]) => ({ path, bytes: data.length, sha256: sha256Hex(data) }));
  const manifest: Record<string, unknown> = {
    format: 1, code: 'MED-IE-01', title: 'Infective endocarditis', class: 12, subject: 'medicine', runtime: 'player@3.0.0', entry: 'index.html', lang: 'en-IN', typicalSec: 360,
    moments: [{ id: 'predict-one', kind: 'predict', title: 'Guess first' }, { id: 'try-it', kind: 'explore', title: 'Try it' }],
    targets: [{ id: 'dial', label: 'the dial' }], resume: true, files: declared, contentHash: sha256Hex(activeContentHashInput(declared)),
    tutorSha256: sha256Hex(activeCanonicalText(tutor)), proofSha256: sha256Hex(activeCanonicalText(proof)),
  };
  opts.edit?.(manifest);
  const signature = { keyId: key.keyId, alg: 'ed25519', sig: sign(null, Buffer.from(activeCanonicalText(manifest), 'utf8'), key.privateKey).toString('base64') };
  opts.afterSign?.(manifest);
  const urls = new Map<string, Uint8Array>([
    [`${FROM}manifest.json`, Buffer.from(JSON.stringify(manifest))],
    [`${FROM}tutor.json`, Buffer.from(JSON.stringify(tutor))],
    [`${FROM}proof.json`, Buffer.from(JSON.stringify(proof))],
    [`${FROM}signature.json`, Buffer.from(JSON.stringify(signature))],
    ...[...pkg].map(([p, d]) => [`${FROM}package/${p}`, d] as [string, Uint8Array]),
  ]);
  return { urls, contentHash: manifest.contentHash as string, manifest };
}

export class FakeRemote implements RemoteFiles {
  urls = new Map<string, Uint8Array>();
  async fetch(url: URL, opts: { maxBytes: number; allowHost: (h: string) => boolean }) {
    if (!opts.allowHost(url.hostname)) throw new RemoteFileFailure('REMOTE_REFUSED', 'host');
    const b = this.urls.get(url.href);
    if (!b) throw new RemoteFileFailure('REMOTE_REFUSED', 'answered 404');
    if (b.byteLength > opts.maxBytes) throw new RemoteFileFailure('REMOTE_TOO_LARGE', 'larger');
    return b;
  }
}
