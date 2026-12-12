// Copied from Alpha `@alpha/content` src/active/schema.ts (commit ebf68a9), ported to zod 4: see ./index.ts.
//
// Active lesson package format v1 (ADR-0050 §2–3; hand-off 04 §2): the manifest, the tutor pack,
// the proof and the signature, as the content side sends them in the upload intent. One copy for the
// API (which validates and stores them), the importer and the learner host.
//
// These four are SIGNED content, so every object is STRICT: an unknown key is refused, not dropped
// (the touch bundles' rule, ADR-0041 §2). Kinds are closed enums, every list and string is capped,
// and text refuses markup and script (`textProblem`). A new field is an app release, never a looser
// schema. Ids are the protocol's opaque form (`^[a-z0-9-]{1,40}$`): data, never pointers.
import { z } from 'zod';
import { textProblem } from './text';

export const ACTIVE_FORMAT_VERSION = 1;
export const ACTIVE_MOMENT_KINDS = ['predict', 'watch', 'explore', 'practice'] as const;
export type ActiveMomentKind = (typeof ACTIVE_MOMENT_KINDS)[number];
/** What a learner did at a moment (spec 02 §3.4). */
export const ACTIVE_OUTCOMES = ['first_try', 'after_help', 'together', 'gave_up', 'shown', 'skipped', 'answered'] as const;
export type ActiveOutcome = (typeof ACTIVE_OUTCOMES)[number];
/** The served file types (spec 02 §6.3); everything else is refused at the intent and 404 when asked for. */
export const ACTIVE_EXTENSIONS = ['html', 'js', 'css', 'json', 'mp3', 'm4a', 'woff2', 'webp', 'png', 'svg'] as const;
/**
 * The one media type per served extension: what an upload URL is signed for (the uploader sends
 * exactly this Content-Type) and, with a charset for text, what the run path answers with.
 */
export const ACTIVE_CONTENT_TYPES: Readonly<Record<(typeof ACTIVE_EXTENSIONS)[number], string>> = {
  html: 'text/html',
  js: 'text/javascript',
  css: 'text/css',
  json: 'application/json',
  mp3: 'audio/mpeg',
  m4a: 'audio/mp4',
  woff2: 'font/woff2',
  webp: 'image/webp',
  png: 'image/png',
  svg: 'image/svg+xml',
};
/** The media type of a served path (by its extension), or null for anything not on the allowlist. */
export function activeContentType(path: string): string | null {
  const ext = path.includes('.') ? path.slice(path.lastIndexOf('.') + 1) : '';
  return Object.hasOwn(ACTIVE_CONTENT_TYPES, ext) ? ACTIVE_CONTENT_TYPES[ext as (typeof ACTIVE_EXTENSIONS)[number]] : null;
}
/**
 * The engine majors this app's hosts can run (spec 02 §4.1: "the runtime major is one the host
 * supports"). A new major is an app release that adds it here; the API refuses any other at intent.
 */
export const ACTIVE_RUNTIME_MAJORS: Readonly<Record<string, readonly number[]>> = { player: [3] };
/** Whether `<engine>@<major>.<minor>.<patch>` names an engine and major the hosts support. */
export function activeRuntimeSupported(runtime: string): boolean {
  const m = /^([a-z][a-z0-9-]{0,31})@(\d{1,3})\.\d{1,3}\.\d{1,3}$/.exec(runtime);
  return Boolean(m && Object.hasOwn(ACTIVE_RUNTIME_MAJORS, m[1]!) && ACTIVE_RUNTIME_MAJORS[m[1]!]!.includes(Number(m[2])));
}
export const ACTIVE_MAX_FILES = 400;
export const ACTIVE_MAX_BYTES = 25 * 1024 * 1024;
export const ACTIVE_MAX_MOMENTS = 60;
export const ACTIVE_MAX_TARGETS = 40;
export const ACTIVE_ENTRY = 'index.html';

const ID = /^[a-z0-9-]{1,40}$/;
/** Names that would reach an object's prototype if a reader ever indexed by them. */
const RESERVED = new Set(['constructor', 'prototype']);
const HEX64 = /^[0-9a-f]{64}$/;
const PATH = /^[a-z0-9_\-./]{1,120}$/;

/** Plain text: no markup, script or braces (the touch bundles' rule). */
export const plain = (max: number) =>
  z
    .string()
    .min(1)
    .max(max)
    .superRefine((v, ctx) => {
      const problem = textProblem(v);
      if (problem) ctx.addIssue({ code: 'custom', message: problem });
    });
/** A moment, target or option id. */
export const ActiveId = z
  .string()
  .regex(ID, 'expected a lowercase id (a-z, 0-9, -; at most 40)')
  .refine((v) => !RESERVED.has(v), 'reserved name');
/** An opaque mistake tag (ADR-0041's format). */
export const MistakeTag = z.string().regex(ID, 'expected a mistake tag (a-z, 0-9, -; at most 40)');
export const Sha256Hex = z.string().regex(HEX64, 'expected a lowercase sha256 hex');
/** `<engine>@<major>.<minor>.<patch>`, e.g. `player@3.0.0`. The host checks it supports the major. */
export const ActiveRuntime = z.string().regex(/^[a-z][a-z0-9-]{0,31}@\d{1,3}\.\d{1,3}\.\d{1,3}$/, 'expected <engine>@<major>.<minor>.<patch>');

/** Why a served path is refused, or null. */
export function activePathProblem(path: string): string | null {
  if (!PATH.test(path)) return 'bad characters or length';
  if (path.startsWith('/') || path.split('/').some((part) => part === '' || part === '.' || part === '..')) return 'not a clean relative path';
  const ext = path.slice(path.lastIndexOf('.') + 1);
  if (!path.includes('.') || !(ACTIVE_EXTENSIONS as readonly string[]).includes(ext)) return 'extension not allowed';
  return null;
}

export const ActiveFile = z
  .object({
    path: z.string().superRefine((v, ctx) => {
      const problem = activePathProblem(v);
      if (problem) ctx.addIssue({ code: 'custom', message: problem });
    }),
    bytes: z.number().int().positive().max(ACTIVE_MAX_BYTES),
    sha256: Sha256Hex,
  })
  .strict();
export type ActiveFile = z.infer<typeof ActiveFile>;

export const ActiveMoment = z
  .object({
    id: ActiveId,
    kind: z.enum(ACTIVE_MOMENT_KINDS),
    title: plain(80),
    mistakes: z.array(MistakeTag).max(10).optional(),
  })
  .strict();
export const ActiveTarget = z.object({ id: ActiveId, label: plain(80) }).strict();

const uniqueBy = <T>(items: readonly T[], key: (t: T) => string): boolean => new Set(items.map(key)).size === items.length;

/** `manifest.json` (04 §2.2), as signed: `files` included. */
export const ActiveManifest = z
  .object({
    format: z.literal(ACTIVE_FORMAT_VERSION),
    code: z.string().regex(/^[A-Z0-9][A-Z0-9-]{1,39}$/, 'expected a lesson code like SCI09-CEL-C06'),
    title: plain(120),
    class: z.number().int().min(1).max(12),
    subject: z.string().regex(/^[a-z][a-z0-9-]{0,39}$/, 'expected a lowercase subject token'),
    runtime: ActiveRuntime,
    entry: z.literal(ACTIVE_ENTRY),
    lang: z.string().regex(/^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}$/, 'expected a language tag like en-IN'),
    typicalSec: z.number().int().min(1).max(3600),
    moments: z.array(ActiveMoment).min(1).max(ACTIVE_MAX_MOMENTS),
    targets: z.array(ActiveTarget).max(ACTIVE_MAX_TARGETS),
    resume: z.boolean(),
    files: z.array(ActiveFile).min(1).max(ACTIVE_MAX_FILES),
    contentHash: Sha256Hex,
    tutorSha256: Sha256Hex,
    proofSha256: Sha256Hex,
  })
  .strict()
  .superRefine((m, ctx) => {
    const issue = (message: string, path: (string | number)[]) => ctx.addIssue({ code: 'custom', message, path });
    if (!uniqueBy(m.moments, (x) => x.id)) issue('moment ids must be unique', ['moments']);
    if (!uniqueBy(m.targets, (x) => x.id)) issue('target ids must be unique', ['targets']);
    if (!uniqueBy(m.files, (x) => x.path)) issue('a file is listed twice', ['files']);
    if (!m.files.some((f) => f.path === m.entry)) issue('the entry page is not in files', ['files']);
    if (m.files.reduce((n, f) => n + f.bytes, 0) > ACTIVE_MAX_BYTES) issue(`over ${ACTIVE_MAX_BYTES} bytes`, ['files']);
  });
export type ActiveManifest = z.infer<typeof ActiveManifest>;

export const ActiveTutorMoment = z
  .object({
    goal: plain(300),
    /** Withheld from the tutor's grounding until the learner finished the moment or pressed "Show me". */
    answer: plain(600).optional(),
    hints: z.array(plain(240)).max(6).optional(),
    targets: z.array(ActiveId).max(10).optional(),
    suggested: z.array(plain(160)).max(6).optional(),
  })
  .strict();

/** `tutor.json` (04 §2.4): for the server and staff only, never served to the lesson page. */
export const ActiveTutorPack = z
  .object({
    format: z.literal(ACTIVE_FORMAT_VERSION),
    concept: plain(1200),
    level: plain(200),
    facts: z.array(plain(240)).max(12),
    misconceptions: z.array(z.object({ tag: MistakeTag, belief: plain(300), fix: plain(300) }).strict()).max(20),
    moments: z.record(ActiveId, ActiveTutorMoment).refine((r) => Object.keys(r).length <= ACTIVE_MAX_MOMENTS, 'too many moments'),
    guardrails: z.array(plain(240)).max(10).optional(),
  })
  .strict();
export type ActiveTutorPack = z.infer<typeof ActiveTutorPack>;

const Count = z.number().int().min(0).max(1_000_000);
const Token = z.string().regex(/^[a-z][a-z0-9-]{0,39}$/, 'expected a lowercase token');

/** `proof.json` (04 §2.5): the content side's checks, a signed self-declaration Alpha cannot re-run. */
export const ActiveProof = z
  .object({
    // zod 3's datetime({ offset: true }), which Alpha runs: seconds optional, offsets +05:30, +0530 or +05.
    builtAt: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}(?::?\d{2})?)$/, 'expected an ISO date-time with an offset'),
    runtime: ActiveRuntime,
    scienceCheck: z
      .object({
        script: z.string().regex(/^[a-z0-9_.-]{1,80}$/),
        cases: Count,
        failed: Count,
      })
      .strict(),
    students: z
      .object({
        views: z.array(Token).max(10),
        types: z.array(Token).max(10),
        runs: Count,
        finished: Count,
        errors: Count,
        layoutFindings: Count,
      })
      .strict(),
    fps: z
      .object({
        medianFps: z.number().min(0).max(1000),
        framesOver50ms: Count,
        device: plain(80),
      })
      .strict(),
    voice: z.object({ lines: Count, voice: plain(80), model: plain(80) }).strict(),
  })
  .strict();
export type ActiveProof = z.infer<typeof ActiveProof>;

/** The commit refuses a package unless its own declared checks are clean (04 §2.5). */
export function proofIsClean(p: ActiveProof): boolean {
  return p.scienceCheck.failed === 0 && p.students.finished === p.students.runs && p.students.errors === 0 && p.students.layoutFindings === 0;
}

/** `{ keyId, alg: 'ed25519', sig }`: Ed25519 over `signedManifestText(manifest)` (04 §2.6). */
export const ActiveSignature = z
  .object({
    keyId: z.string().regex(/^[a-z0-9][a-z0-9-]{0,63}$/, 'expected a key id like solvico-2026-11'),
    alg: z.literal('ed25519'),
    /** 64 bytes, standard base64 with padding. */
    sig: z.string().regex(/^[A-Za-z0-9+/]{86}==$/, 'expected a 64-byte base64 signature'),
  })
  .strict();
export type ActiveSignature = z.infer<typeof ActiveSignature>;
