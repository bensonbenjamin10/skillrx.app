// Copied from Alpha `@alpha/content` src/active/bridge.ts (commit ebf68a9), ported to zod 4: see ./index.ts.
//
// The active lesson bridge, protocol v1 (ADR-0050 §2; hand-off 02 §6.4): the only way a lesson and
// the app talk. Every message is JSON `{ v: 1, type, ... }`, at most 16 KB, at most 20 a second.
//
// Content is never trusted. Both directions are zod schemas with closed `type`s and capped fields;
// a message of an unknown type is IGNORED (the spec's rule; the host may warn in development), and
// unknown fields are stripped, never passed on. A message that parses is then checked against the
// package's manifest (`lessonMessageFits`, `hostCommandFits`): a moment or target the manifest does
// not declare is ignored, never guessed. The rate limit is the host's (step L3).
import { z } from 'zod';
import { ACTIVE_OUTCOMES, ActiveId, ActiveRuntime, MistakeTag, Sha256Hex, type ActiveManifest } from './schema';

export const BRIDGE_VERSION = 1;
export const BRIDGE_MAX_BYTES = 16 * 1024;
export const BRIDGE_MAX_PER_SECOND = 20;

/** A line the host may show or give the tutor as context: capped, no control characters. */
// eslint-disable-next-line no-control-regex
const CONTROL = new RegExp('[\\u0000-\\u001f\\u007f\\u2028\\u2029]');
const line = (max: number) =>
  z
    .string()
    .max(max)
    .refine((v) => !CONTROL.test(v), 'control characters');
const Seconds = z.number().int().min(0).max(86_400);
const Step = z.number().int().min(1).max(4);
const Insets = z.object({
  top: z.number().min(0).max(2000),
  right: z.number().min(0).max(2000),
  bottom: z.number().min(0).max(2000),
  left: z.number().min(0).max(2000),
});
const msg = <T extends string, S extends z.ZodRawShape>(type: T, shape: S) => z.object({ v: z.literal(BRIDGE_VERSION), type: z.literal(type), ...shape });

// ── Lesson → host ───────────────────────────────────────────────────────────────────────────────
export const LessonReady = msg('ready', {
  code: z.string().max(40),
  runtime: ActiveRuntime,
  contentHash: Sha256Hex,
});
export const LessonState = msg('state', {
  momentId: ActiveId.optional(),
  card: line(40),
  headline: line(200).optional(),
  note: z.array(line(200)).max(6).optional(),
  readout: line(200).optional(),
  /** Model values the lesson shows ("egg size 1.5×"): a flat map of at most 12 short values. */
  extra: z
    .record(z.string().regex(/^[A-Za-z][A-Za-z0-9_]{0,31}$/), z.union([line(80), z.number().finite(), z.boolean()]))
    .refine((r) => Object.keys(r).length <= 12, 'too many values')
    .optional(),
});
export const LessonVoice = msg('voice', { speaking: z.boolean() });
export const LessonMoment = msg('moment', {
  momentId: ActiveId,
  outcome: z.enum(ACTIVE_OUTCOMES),
  help: z.number().int().min(0).max(4),
  tries: z.number().int().min(0).max(999).optional(),
  seconds: Seconds.optional(),
  mistakes: z.array(MistakeTag).max(10).optional(),
  showMe: z.boolean().optional(),
  /** The option id picked in a prediction. Never counts (ADR-0022). */
  guess: ActiveId.optional(),
});
export const LessonHelp = msg('help', {
  momentId: ActiveId,
  step: Step,
  why: line(200).optional(),
});
export const LessonStuck = msg('stuck', { momentId: ActiveId, step: Step });
export const LessonProgress = msg('progress', {
  index: z.number().int().min(0).max(999),
  of: z.number().int().min(1).max(999),
  label: line(80),
});
export const LessonDone = msg('done', { seconds: Seconds });
export const LessonError = msg('error', { message: line(200) });

export const LessonMessage = z.discriminatedUnion('type', [
  LessonReady,
  LessonState,
  LessonVoice,
  LessonMoment,
  LessonHelp,
  LessonStuck,
  LessonProgress,
  LessonDone,
  LessonError,
]);
export type LessonMessage = z.infer<typeof LessonMessage>;
export const LESSON_MESSAGE_TYPES = LessonMessage.options.map((o) => o.shape.type.value);

// ── Host → lesson ───────────────────────────────────────────────────────────────────────────────
export const HostInit = msg('init', {
  lang: z.string().regex(/^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}$/),
  insets: Insets,
  reducedMotion: z.boolean(),
  muted: z.boolean(),
  resume: z.object({ momentId: ActiveId }).optional(),
});
export const HostInsets = msg('insets', { insets: Insets });
export const HostPause = msg('pause', {});
export const HostResume = msg('resume', {});
export const HostDuck = msg('duck', { on: z.boolean() });
export const HostPoint = msg('point', { target: ActiveId });
export const HostShowMe = msg('showMe', { momentId: ActiveId });
export const HostReplay = msg('replay', { momentId: ActiveId });

export const HostMessage = z.discriminatedUnion('type', [HostInit, HostInsets, HostPause, HostResume, HostDuck, HostPoint, HostShowMe, HostReplay]);
export type HostMessage = z.infer<typeof HostMessage>;

export type BridgeParse<T> =
  | { ok: true; message: T }
  | {
      ok: false;
      reason: 'too_large' | 'not_json' | 'wrong_version' | 'unknown_type' | 'invalid';
    };

/**
 * Read one message the lesson posted (a JSON string, or an already-parsed object from `postMessage`).
 * Never throws. An unknown `type` is `unknown_type`: the caller ignores it.
 */
export function parseLessonMessage(raw: unknown): BridgeParse<LessonMessage> {
  let value = raw;
  if (typeof raw === 'string') {
    if (new TextEncoder().encode(raw).length > BRIDGE_MAX_BYTES) return { ok: false, reason: 'too_large' };
    try {
      value = JSON.parse(raw);
    } catch {
      return { ok: false, reason: 'not_json' };
    }
  } else {
    let text: string | undefined;
    try {
      text = JSON.stringify(raw);
    } catch {
      return { ok: false, reason: 'not_json' };
    }
    if (text === undefined) return { ok: false, reason: 'not_json' };
    if (new TextEncoder().encode(text).length > BRIDGE_MAX_BYTES) return { ok: false, reason: 'too_large' };
  }
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return { ok: false, reason: 'invalid' };
  const v = value as { v?: unknown; type?: unknown };
  if (v.v !== BRIDGE_VERSION) return { ok: false, reason: 'wrong_version' };
  if (typeof v.type !== 'string' || !(LESSON_MESSAGE_TYPES as readonly string[]).includes(v.type)) return { ok: false, reason: 'unknown_type' };
  const parsed = LessonMessage.safeParse(value);
  return parsed.success ? { ok: true, message: parsed.data } : { ok: false, reason: 'invalid' };
}

/** Whether a parsed lesson message names only what the manifest declares (and the hash it was signed for). */
export function lessonMessageFits(m: LessonMessage, manifest: Pick<ActiveManifest, 'moments' | 'contentHash'>): boolean {
  const moments = new Set(manifest.moments.map((x) => x.id));
  switch (m.type) {
    case 'ready':
      return m.contentHash === manifest.contentHash;
    case 'state':
      return m.momentId === undefined || moments.has(m.momentId);
    case 'moment':
    case 'help':
    case 'stuck':
      return moments.has(m.momentId);
    default:
      return true;
  }
}

/** Where the run is, as the host saw it from the lesson's own messages. */
export interface RunPosition {
  current: string | null;
  reached: ReadonlySet<string>;
}

/**
 * Whether the host may send this command now (02 §6.4): `point` only at a declared target; `showMe`
 * only for the current moment; `replay` only for a moment already reached; `init.resume` only to a
 * declared moment of a package that supports resume. Anything else is never sent.
 */
export function hostCommandFits(c: HostMessage, manifest: Pick<ActiveManifest, 'moments' | 'targets' | 'resume'>, at: RunPosition): boolean {
  const moments = new Set(manifest.moments.map((x) => x.id));
  switch (c.type) {
    case 'point':
      return manifest.targets.some((t) => t.id === c.target);
    case 'showMe':
      return moments.has(c.momentId) && at.current === c.momentId;
    case 'replay':
      return moments.has(c.momentId) && at.reached.has(c.momentId);
    case 'init':
      return c.resume === undefined || (manifest.resume && moments.has(c.resume.momentId));
    default:
      return true;
  }
}
