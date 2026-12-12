import { createHash, createPublicKey, verify } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  ACTIVE_EXTENSIONS,
  ACTIVE_FORMAT_VERSION,
  ACTIVE_MOMENT_KINDS,
  ACTIVE_OUTCOMES,
  BRIDGE_VERSION,
  LESSON_MESSAGE_TYPES,
  activeCanonicalText,
  activeContentHashInput,
  activeRuntimeSupported,
  checkActivePackage,
  hostCommandFits,
  lessonMessageFits,
  parseLessonMessage,
  proofIsClean,
} from './index';

/**
 * Pins our copy of Alpha's package v1 and bridge v1 to Alpha itself: the fixture is the content side's real signed
 * export (the osmosis lesson, Alpha hand-off fixtures, 27 Nov 2026), checked there by Alpha's own code. If our schemas,
 * canonical text or hash inputs drift from Alpha's by one byte, the signature below stops verifying.
 */
const intent = JSON.parse(readFileSync(new URL('../fixtures/active-osmosis-intent.json', import.meta.url), 'utf8')) as {
  contentHash: string;
  manifest: Record<string, unknown> & {
    files: Array<{ path: string; bytes: number; sha256: string }>;
    moments: Array<{ id: string }>;
  };
  tutor: unknown;
  proof: unknown;
  signature: { keyId: string; alg: string; sig: string };
};
/** The content side's publisher key (public), as Alpha's fixtures give it. */
const SOLVICO_2026_11 = '9pQgXpQaco5URX1SLy8fJjhE5WGeILme/2mjNRxy1mw=';
const sha = (s: string): string => createHash('sha256').update(s, 'utf8').digest('hex');
const publicKey = createPublicKey({
  key: Buffer.concat([Buffer.from('302a300506032b6570032100', 'hex'), Buffer.from(SOLVICO_2026_11, 'base64')]),
  format: 'der',
  type: 'spki',
});
const signed = (manifest: unknown): boolean =>
  verify(null, Buffer.from(activeCanonicalText(manifest), 'utf8'), publicKey, Buffer.from(intent.signature.sig, 'base64'));

describe('active lessons: the copy is pinned to Alpha', () => {
  it('keeps the one-way-door constants', () => {
    expect(ACTIVE_FORMAT_VERSION).toBe(1);
    expect(BRIDGE_VERSION).toBe(1);
    expect(ACTIVE_MOMENT_KINDS).toEqual(['predict', 'watch', 'explore', 'practice']);
    expect(ACTIVE_OUTCOMES).toEqual(['first_try', 'after_help', 'together', 'gave_up', 'shown', 'skipped', 'answered']);
    expect(ACTIVE_EXTENSIONS).toEqual(['html', 'js', 'css', 'json', 'mp3', 'm4a', 'woff2', 'webp', 'png', 'svg']);
    expect(LESSON_MESSAGE_TYPES).toEqual(['ready', 'state', 'voice', 'moment', 'help', 'stuck', 'progress', 'done', 'error']);
  });

  it('accepts the real signed export, and its signature verifies over our canonical text', () => {
    const docs = checkActivePackage(intent.manifest, intent.tutor, intent.proof);
    expect(docs.ok).toBe(true);
    expect(signed(intent.manifest)).toBe(true);
    expect(sha(activeContentHashInput(intent.manifest.files))).toBe(intent.contentHash);
    expect(intent.manifest.contentHash).toBe(intent.contentHash);
    expect(sha(activeCanonicalText(intent.tutor))).toBe(intent.manifest.tutorSha256);
    expect(sha(activeCanonicalText(intent.proof))).toBe(intent.manifest.proofSha256);
    if (docs.ok) {
      expect(activeRuntimeSupported(docs.manifest.runtime)).toBe(true);
      expect(proofIsClean(docs.proof)).toBe(true);
    }
  });

  it('a manifest changed after signing no longer verifies', () => {
    expect(signed({ ...intent.manifest, title: 'Osmosis, edited' })).toBe(false);
  });

  it('writes canonical text as Alpha does: sorted keys, no spaces, non-ASCII as itself, undefined dropped', () => {
    expect(activeCanonicalText({ b: 1, a: [{ d: 'é', c: undefined }] })).toBe('{"a":[{"d":"é"}],"b":1}');
  });

  it('refuses markup in signed text and unknown keys in signed documents', () => {
    const bad = checkActivePackage({ ...intent.manifest, title: '<b>Osmosis</b>' }, intent.tutor, intent.proof);
    expect(bad.ok).toBe(false);
    const extra = checkActivePackage({ ...intent.manifest, extra: 1 }, intent.tutor, intent.proof);
    expect(extra.ok).toBe(false);
  });

  it('reads a proof time as Alpha does (zod 3): seconds optional, offsets with or without a colon', () => {
    for (const builtAt of ['2026-11-27T16:20:00+05:30', '2026-11-27T16:20+05:30', '2026-11-27T16:20:00+0530', '2026-11-27T10:50:00Z'])
      expect(checkActivePackage(intent.manifest, intent.tutor, { ...(intent.proof as object), builtAt }).ok).toBe(true);
    expect(checkActivePackage(intent.manifest, intent.tutor, { ...(intent.proof as object), builtAt: '27 Nov 2026' }).ok).toBe(false);
  });

  it('reads bridge messages and checks them against the manifest', () => {
    const manifest = {
      moments: intent.manifest.moments as never,
      targets: [],
      contentHash: intent.contentHash,
      resume: true,
    };
    const first = intent.manifest.moments[0]!.id;
    const ready = parseLessonMessage(
      JSON.stringify({
        v: 1,
        type: 'ready',
        code: 'SCI09-CEL-C03',
        runtime: 'player@3.0.0',
        contentHash: intent.contentHash,
      }),
    );
    expect(ready.ok && lessonMessageFits(ready.message, manifest)).toBe(true);
    expect(parseLessonMessage({ v: 1, type: 'teleport' })).toEqual({
      ok: false,
      reason: 'unknown_type',
    });
    expect(parseLessonMessage({ v: 2, type: 'done', seconds: 1 })).toEqual({
      ok: false,
      reason: 'wrong_version',
    });
    const moment = parseLessonMessage({
      v: 1,
      type: 'moment',
      momentId: 'not-declared',
      outcome: 'first_try',
      help: 0,
    });
    expect(moment.ok && lessonMessageFits(moment.message, manifest)).toBe(false);
    expect(
      hostCommandFits({ v: 1, type: 'showMe', momentId: first }, manifest, {
        current: first,
        reached: new Set([first]),
      }),
    ).toBe(true);
    expect(
      hostCommandFits({ v: 1, type: 'replay', momentId: first }, manifest, {
        current: null,
        reached: new Set(),
      }),
    ).toBe(false);
  });
});
