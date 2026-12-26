import { SegmentId } from '@skillrx/contracts';
import { z } from 'zod';

/** An on/off switch: exactly "true" or "false"; unset is off. */
const flag = z.enum(['true', 'false']).default('false').transform((v) => v === 'true');
const flagOn = z.enum(['true', 'false']).default('true').transform((v) => v === 'true');

const Env = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  /** Which deployment this is. Required, with no default, so a deploy that forgets it fails to boot. */
  APP_ENV: z.enum(['local', 'staging', 'production']),
  PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.string().min(1),
  CORS_ORIGINS: z.string().default(''),
  /**
   * SameSite of the web refresh cookie. `none` (with Secure) while the learner web app and the API are on different
   * sites (two *.up.railway.app hosts: that suffix is on the Public Suffix List, so each host is its own site). Once
   * they share a site (skillrx.app and api.skillrx.app), set `lax` or `strict`.
   */
  AUTH_COOKIE_SAMESITE: z.enum(['none', 'lax', 'strict']).default('none'),
  /**
   * The site the website's sign-in hint cookie is set for (`skillrx.app`: the public site and the app share it). Unset:
   * no hint, and the website's header always offers Sign in. It holds no token (contracts SESSION_HINT_COOKIE).
   */
  SESSION_HINT_DOMAIN: z.preprocess((v) => (v === '' ? undefined : v), z.string().regex(/^[a-z0-9-]+(\.[a-z0-9-]+)+$/, 'SESSION_HINT_DOMAIN is a host name, like skillrx.app').optional()),
  /** Proxies in front of the API (Railway's edge = 1). Only that many X-Forwarded-For hops are trusted, so a client cannot set its own IP. */
  TRUST_PROXY_HOPS: z.coerce.number().int().min(0).default(1),
  /**
   * A probe for TRUST_PROXY_HOPS: on, each sign-in request logs `AUTH_FORWARDED` with the raw X-Forwarded-For, the
   * derived `req.ip` and its source key (no phone, no code). Turn on briefly after a deploy or a proxy change, then off.
   */
  AUTH_LOG_FORWARDED: flag,
  /** Signs access tokens (HS256). At least 32 random characters; rotate by redeploying with a new value. */
  JWT_SECRET: z.string().min(32),
  /** Twilio Verify. All three set: codes go out by WhatsApp and SMS. None set: the dev sender, allowed only with APP_ENV=local. */
  TWILIO_ACCOUNT_SID: z.string().optional(),
  TWILIO_AUTH_TOKEN: z.string().optional(),
  TWILIO_VERIFY_SERVICE_SID: z.string().optional(),
  /**
   * The store reviewers' sign-in (App Review, Google Play): ONE number (E.164, a mobile the owner holds and uses for
   * nothing else) that signs in with ONE fixed 6-digit code, no WhatsApp sent. Both set or neither; unset, it is off.
   * Never a code for any other number. Every use is logged as REVIEW_SIGN_IN_* (adapters/review).
   */
  REVIEW_SIGN_IN_PHONE: z.preprocess((v) => (v === '' ? undefined : v), z.string().regex(/^\+[1-9]\d{7,14}$/, 'REVIEW_SIGN_IN_PHONE is a number in E.164, like +919400000001').optional()),
  REVIEW_SIGN_IN_CODE: z.preprocess((v) => (v === '' ? undefined : v), z.string().regex(/^\d{6}$/, 'REVIEW_SIGN_IN_CODE is 6 digits').optional()),
  /** Gemini (content drafting, Ask about this). Read only by the AI adapter. Unset: AI calls answer AI_NOT_CONFIGURED. */
  GEMINI_API_KEY: z.string().optional(),
  /** The Gemini model (https://ai.google.dev/gemini-api/docs/models). Change it here when Google retires one. */
  GEMINI_MODEL: z.string().regex(/^[a-z0-9][a-z0-9.-]*$/, 'GEMINI_MODEL is a model code, like gemini-3.8-flash').default('gemini-3.8-flash'),
  /**
   * A stronger Gemini model for the few calls where a wrong word costs most (`careful`: writing a daily update and checking
   * it). Unset: GEMINI_MODEL does those too. The Gemini 4 models need a key on a paid plan.
   */
  GEMINI_CAREFUL_MODEL: z.preprocess((v) => (v === '' ? undefined : v), z.string().regex(/^[a-z0-9][a-z0-9.-]*$/, 'GEMINI_CAREFUL_MODEL is a model code, like gemini-4-neon').optional()),
  /**
   * Claude (Anthropic), the backup for the daily updates' own calls (choosing, writing, checking, drawing) when Gemini gives
   * no reply to use (ADR-0049). A doctor's questions never go to it. Unset: no backup. The model code: https://platform.claude.com/docs/en/about-claude/models
   */
  ANTHROPIC_API_KEY: z.preprocess((v) => (typeof v === 'string' ? v.trim() || undefined : v), z.string().optional()),
  ANTHROPIC_MODEL: z.string().regex(/^claude-[a-z0-9-]+$/, 'ANTHROPIC_MODEL is a model code, like claude-opus-5-6').default('claude-opus-5-6'),
  /** The embedding model for search (Gemini embeddings, 768 numbers per vector). Changing it re-embeds the index. */
  GEMINI_EMBED_MODEL: z.string().regex(/^[a-z0-9][a-z0-9.-]*$/, 'GEMINI_EMBED_MODEL is a model code, like gemini-embedding-001').default('gemini-embedding-001'),
  /**
   * Razorpay web checkout (R1-09, ADR-0005). Key id and secret together switch web checkout on; neither: checkout is
   * honestly unavailable. The webhook secret (set in Razorpay's dashboard) checks the webhook's signature; without it the
   * webhook refuses everything and payments are granted by the checkout's own signed result only.
   */
  RAZORPAY_KEY_ID: z.string().optional(),
  RAZORPAY_KEY_SECRET: z.string().optional(),
  RAZORPAY_WEBHOOK_SECRET: z.string().optional(),
  /** RevenueCat's webhook Authorization header value (set the same string in RevenueCat). Unset: the store webhook refuses everything. */
  REVENUECAT_WEBHOOK_SECRET: z.string().optional(),
  /**
   * A local-only checkout gateway for development and the integration tests: it settles a payment at once with a real
   * signature over a dev secret. Refused outside APP_ENV=local, and ignored when Razorpay keys are set.
   */
  DEV_CHECKOUT: flag,
  /**
   * An admin may give a plan to an account through the connector (`grant_plan`, R1-185), for testing where no gateway
   * is configured. Unset: on everywhere but APP_ENV=production. Set true or false to say so outright (production only
   * with true). Off: the grant routes answer GRANTS_OFF and nothing is granted; ending a grant always works.
   */
  ADMIN_GRANTS_ENABLED: z.preprocess((v) => (v === '' ? undefined : v), z.enum(['true', 'false']).transform((v) => v === 'true').optional()),
  /**
   * Who is an admin: a comma-separated list of E.164 phones. A doctor signed in with a listed phone gets role
   * `admin`, checked on every request, so removing a phone (and redeploying) demotes at once. Empty: no admins.
   */
  ADMIN_PHONES: z
    .string()
    .default('')
    .transform((s) => s.split(',').map((p) => p.trim()).filter(Boolean))
    .pipe(z.array(z.string().regex(/^\+[1-9]\d{7,14}$/, 'ADMIN_PHONES lists E.164 phones, like +919812345678'))),
  /**
   * Our asset host for serving media variants once the media library is built (ADR-0008 §4): comma-separated
   * hostnames. No check uses it today (v1 figures, which it gated, are gone in schema v2).
   */
  CONTENT_ASSET_HOSTS: z
    .string()
    .default('')
    .transform((s) => s.split(',').map((h) => h.trim().toLowerCase()).filter(Boolean))
    .pipe(z.array(z.string().regex(/^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/, 'CONTENT_ASSET_HOSTS lists hostnames, like upload.wikimedia.org'))),
  /**
   * The media bucket (ADR-0008 §4): any S3-compatible store (a Railway bucket today; R2 or S3 by changing these only).
   * Endpoint, bucket and both keys together switch it on. None: an in-memory bucket with APP_ENV=local, else picture
   * imports answer DEPENDENCY_UNAVAILABLE. On Railway, reference the bucket's own variables (${{media.ENDPOINT}}, …).
   */
  STORAGE_S3_ENDPOINT: z.url({ protocol: /^https?$/ }).optional(),
  STORAGE_S3_BUCKET: z.string().regex(/^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$/, 'STORAGE_S3_BUCKET is a bucket name').optional(),
  STORAGE_S3_REGION: z.preprocess((v) => (v === '' ? undefined : v), z.string().min(1).default('auto')),
  STORAGE_S3_ACCESS_KEY_ID: z.string().optional(),
  STORAGE_S3_SECRET_ACCESS_KEY: z.string().optional(),
  /** How the bucket is addressed: `virtual-host` (https://<bucket>.<endpoint host>, Railway and R2) or `path`. */
  STORAGE_S3_URL_STYLE: z.preprocess((v) => (v === '' ? undefined : v), z.enum(['virtual-host', 'path']).default('virtual-host')),
  /**
   * With a real bucket bound, each boot keeps its CORS rule for Listen's web player (origins from CORS_ORIGINS and
   * LEARNER_WEB_URL, https only) and checks one recording answers Range with 206 (R1-182). Off: neither runs.
   */
  STORAGE_CORS_ENSURE: flagOn,
  /**
   * The admin connector for Claude and ChatGPT (ADR-0004). Off: /mcp, /oauth/* and the discovery documents are 404.
   * Writes is a second switch: off, the connector reads only (write tools are neither listed nor callable).
   */
  ADMIN_MCP_ENABLED: flag,
  ADMIN_MCP_WRITES_ENABLED: flag,
  /** This API's public origin (https://api.skillrx.app): the OAuth issuer. Required outside local when the connector is on. */
  PUBLIC_API_URL: z.url().optional(),
  /** The learner web app's origin; its /connect-ai page is where an admin allows an AI app. Required outside local when the connector is on. */
  LEARNER_WEB_URL: z.url().optional(),
  /** Free reading minutes per day (billing's meter). Unset: the billing configuration's 15. Applies from each doctor's next day. */
  FREE_READING_MINUTES: z.preprocess((v) => (v === '' ? undefined : v), z.coerce.number().int().min(0).max(1440).optional()),
  /** Cards in a doctor's daily recall (learning, R1-07). Unset: 8 (about 3 minutes). */
  RECALL_CARDS_PER_DAY: z.preprocess((v) => (v === '' ? undefined : v), z.coerce.number().int().min(1).max(30).optional()),
  /**
   * Today shows the recall step (`session.recall`, `recall`) when on, which is the default now that the Recall screens
   * are built (R1-07). Kept as a switch so recall can be taken off Today without a deploy of the app: set it to false.
   */
  RECALL_IN_TODAY: flagOn,
  /**
   * Rx's daily reminder (engagement, R1-13, ADR-0006): on, this process checks every minute for doctors whose reminder
   * time has come and sends it by push and WhatsApp. Off by default, so staging sends only when turned on.
   */
  REMINDERS_ENABLED: flag,
  /**
   * Rx's line in the reminder and comeback push (R1-214, ADR-0030). `shadow` (the default): the model writes checked
   * templates each day and they are logged (`NUDGE_LINE_TEMPLATE`), but the fixed words go out, until Benson has read
   * some. `on`: the lines go out, the server filling every fact. `off` (or no AI key): nothing is asked.
   */
  NUDGE_AI_LINES: z.enum(['off', 'shadow', 'on']).default('shadow'),
  /**
   * The search index's upkeep (content, ADR-0014): on, this process checks each minute for live notes not yet indexed
   * and passages waiting for their vectors. On by default; tests turn it off and call the indexer's tick themselves.
   */
  SEARCH_INDEXER_ENABLED: flagOn,
  /**
   * Listen's recorder (content, R1-25 P2a, ADR-0028): on, this process records the audio of live notes in each bound
   * voice, each minute and right after a publish. On by default; tests turn it off and call the recorder's tick themselves.
   */
  LISTEN_RECORDER_ENABLED: flagOn,
  /** Characters the Standard voice may record in a UTC day, all notes together: the cost guard. */
  LISTEN_DAILY_CHARS_STANDARD: z.preprocess((v) => (v === '' ? undefined : v), z.coerce.number().int().min(0).default(1_000_000)),
  /** A section (or question, or phrases) file with more characters than this is not recorded: LISTEN_SECTION_TOO_LONG. */
  LISTEN_MAX_SECTION_CHARS: z.preprocess((v) => (v === '' ? undefined : v), z.coerce.number().int().min(1).default(20_000)),
  /**
   * Listen's Standard voice (R1-25 P2b, ADR-0028): Google Cloud Text-to-Speech. The key (restricted to the
   * Text-to-Speech API; not GEMINI_API_KEY) and the voice together bind it; neither: no Standard voice, the manifest
   * says `unavailable`. The voice and the pace are part of every recording's key: chosen by ear before the first paid
   * run, then pinned (changing either records every note again). Chirp voices take no SSML marks and are refused.
   */
  GOOGLE_TTS_API_KEY: z.preprocess((v) => (v === '' ? undefined : v), z.string().optional()),
  GOOGLE_TTS_VOICE: z.preprocess(
    (v) => (v === '' ? undefined : v),
    z.string().regex(/^[a-z]{2,3}-[A-Z]{2}-(Neural2|Wavenet|Standard)-[A-Z]$/, 'GOOGLE_TTS_VOICE is a Neural2, Wavenet or Standard voice, like en-IN-Neural2-A').optional(),
  ),
  GOOGLE_TTS_SPEAKING_RATE: z.preprocess((v) => (v === '' ? undefined : v), z.coerce.number().min(0.25).max(2).default(1)),
  /** The local dev voice: silence in the shape of speech, so Listen works with no vendor. Refused outside APP_ENV=local. */
  DEV_VOICE: flag,
  /**
   * Delete my account (identity, R1-43, ADR-0019): days between a doctor's request and the deletion, during which
   * they can keep the account. 30 as the boards draw it; 0 deletes at once (and then there is no "Keep my account").
   */
  ACCOUNT_DELETION_WINDOW_DAYS: z.preprocess((v) => (v === '' ? undefined : v), z.coerce.number().int().min(0).max(90).default(30)),
  /**
   * The deletion clock: on, this process checks every minute for requests whose date has come and deletes those
   * accounts. On by default and meant to stay on (a request nobody carries out is a broken promise); tests turn it
   * off and call the tick themselves.
   */
  ACCOUNT_DELETION_TICK_ENABLED: flagOn,
  /**
   * The website's Ask Rx demo (learning, ADR-0021). The secret the public website's server sends as `x-website-key`:
   * 32 characters or more. Two may be listed (comma-separated) while the key is being changed. Unset: the demo route
   * is switched off and answers 503. Set it only once the ADR's release conditions hold.
   */
  WEBSITE_API_KEY: z
    .string()
    .default('')
    .transform((s) => s.split(',').map((k) => k.trim()).filter(Boolean))
    .pipe(z.array(z.string().min(32, 'WEBSITE_API_KEY is 32 characters or more')).max(2, 'WEBSITE_API_KEY lists two keys at most')),
  /** The most model calls the demo makes in an India day: its cost ceiling (500, Benson's choice, D-66). 0 answers nothing. */
  ASK_DEMO_PER_DAY: z.preprocess((v) => (v === '' ? undefined : v), z.coerce.number().int().min(0).max(10_000).default(500)),
  /**
   * The demo's clock: on, this process deletes the demo's counts of days gone by, each hour. On by default and meant
   * to stay on (the privacy text promises it); tests turn it off and call the purge themselves.
   */
  ASK_DEMO_PURGE_ENABLED: flagOn,
  /**
   * Typed notes' clock (R1-24c): on, this process deletes notes that have stood deleted 30 days, each hour, so their
   * words go as the contract promises even when she never writes again. On by default and meant to stay on; tests
   * turn it off and call the purge themselves.
   */
  NOTES_PURGE_ENABLED: flagOn,
  /**
   * The website's "Tell me when it opens" list (engagement, ADR-0022). Off by default: on, the site's server may add a
   * visitor's number to a specialty's list. Needs WAITLIST_KEY and WEBSITE_API_KEY. Turn on only once Benson has
   * answered on the ADR and the privacy policy says what the list keeps.
   */
  WAITLIST_ENABLED: flag,
  /**
   * The list's own secret: 32 random bytes, base64 (44 characters). It encrypts each number at rest and keys the hash
   * a number is found by. Fixed: changed, every number already listed is lost to the list (ADR-0022).
   */
  WAITLIST_KEY: z.string().regex(/^[A-Za-z0-9+/]{43}=$/, 'WAITLIST_KEY is 32 random bytes in base64 (openssl rand -base64 32)').optional(),
  /** Requests (joins and leaves) the list takes in an India day, in all. */
  WAITLIST_PER_DAY: z.preprocess((v) => (v === '' ? undefined : v), z.coerce.number().int().min(0).max(100_000).default(1000)),
  /** The list's clock: each hour, deletes counts of days gone by and rows past their keeping time. On by default; tests turn it off. */
  WAITLIST_PURGE_ENABLED: flagOn,
  /**
   * The updates' content engine (updates, ADR-0038): on, this process reads the public sources once an India day for
   * each specialty listed and writes drafts for a doctor to sign off. Off by default; it can never publish.
   */
  UPDATES_ENGINE_ENABLED: flag,
  /** The updates that came with the build wait as drafts a minute after boot. */
  UPDATES_LOAD_SHIPPED: flagOn,
  /** The specialties the engine writes for, comma-separated ids from the catalogue. */
  UPDATES_SPECIALTIES: z.string().default('').transform((s) => (s.trim() ? s.split(',').map((x) => x.trim()).filter(Boolean) : ['general-medicine'])),
  /** How many updates each specialty should have, for the catch-up to fill from the past year: `anaesthesiology:10,paediatrics:10`. Empty: no catch-up. */
  UPDATES_CATCH_UP: z.string().default('').transform((s, ctx) => {
    const wanted = new Map<string, number>();
    for (const part of s.split(',').map((x) => x.trim()).filter(Boolean)) {
      const m = /^([a-z-]+):(\d{1,2})$/.exec(part);
      if (m) wanted.set(m[1]!, Number(m[2]));
      else ctx.addIssue({ code: 'custom', message: `"${part}" is not a specialty and a number, like paediatrics:10` });
    }
    return wanted;
  }),
  /**
   * The stages a doctor can choose, comma-separated (mbbs, pg, resident, practice; ADR-0050). A stage left out is closed:
   * it is not offered and no one can move into it; a doctor already on it keeps their plan. `resident` must be open: the
   * website's first plan is a resident's.
   */
  STAGES_OPEN: z.string().default('').transform((s) => (s.trim() ? s.split(',').map((x) => x.trim()).filter(Boolean) : ['resident', 'practice'])).pipe(z.array(SegmentId).refine((s) => s.includes('resident'), 'STAGES_OPEN must include resident')),
  /** The WhatsApp sender for reminders: `whatsapp:+<number>`, `+<number>` or a Messaging Service SID (MG…). */
  TWILIO_WHATSAPP_FROM: z.string().optional(),
  /** The approved WhatsApp reminder template's Content SID (HX…), docs/domains/messaging.md. */
  TWILIO_REMINDER_CONTENT_SID: z.string().regex(/^HX[0-9a-fA-F]{32}$/, 'TWILIO_REMINDER_CONTENT_SID is a Content SID, like HX…').optional(),
  /** Expo access token: only when the Expo project turned on enhanced push security. */
  EXPO_ACCESS_TOKEN: z.string().optional(),
  /** Cloudflare Stream (our recordings, D-33). All five set: Stream videos play from signed links; none: they answer DEPENDENCY_UNAVAILABLE. */
  CLOUDFLARE_ACCOUNT_ID: z.string().optional(),
  CLOUDFLARE_STREAM_API_TOKEN: z.string().optional(),
  /** Stream's signing key (POST /stream/keys): its id, and its private key as given (`pem`, base64). Grants are signed with it locally. */
  CLOUDFLARE_STREAM_SIGNING_KEY_ID: z.string().optional(),
  CLOUDFLARE_STREAM_SIGNING_KEY_PEM: z.string().optional(),
  /** The `<code>` in the account's Stream subdomain customer-<code>.cloudflarestream.com. */
  CLOUDFLARE_STREAM_CUSTOMER_CODE: z.string().regex(/^[a-z0-9]+$/, 'CLOUDFLARE_STREAM_CUSTOMER_CODE is the code in customer-<code>.cloudflarestream.com').optional(),
  /** Vimeo (our recordings, as Medico). A personal access token with the video_files scope; unset: Vimeo videos answer DEPENDENCY_UNAVAILABLE. */
  VIMEO_ACCESS_TOKEN: z.string().optional(),
  /** Railway sets this on deploy; shown by /v1/health. */
  RAILWAY_GIT_COMMIT_SHA: z.string().optional(),
});
export type Env = z.infer<typeof Env>;

/** Cross-field rules a schema cannot say alone. Lists what is wrong, by key. */
function problems(env: Env): string[] {
  const twilio = [env.TWILIO_ACCOUNT_SID, env.TWILIO_AUTH_TOKEN, env.TWILIO_VERIFY_SERVICE_SID];
  const out: string[] = [];
  const storage = [env.STORAGE_S3_ENDPOINT, env.STORAGE_S3_BUCKET, env.STORAGE_S3_ACCESS_KEY_ID, env.STORAGE_S3_SECRET_ACCESS_KEY];
  if (env.STORAGE_S3_URL_STYLE === 'virtual-host' && env.STORAGE_S3_BUCKET?.includes('.')) out.push('STORAGE_S3_URL_STYLE (a bucket name with dots breaks https as a host name: use path)');
  const stream = [env.CLOUDFLARE_ACCOUNT_ID, env.CLOUDFLARE_STREAM_API_TOKEN, env.CLOUDFLARE_STREAM_CUSTOMER_CODE, env.CLOUDFLARE_STREAM_SIGNING_KEY_ID, env.CLOUDFLARE_STREAM_SIGNING_KEY_PEM];
  if (stream.some(Boolean) && !stream.every(Boolean)) out.push('CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_STREAM_API_TOKEN, CLOUDFLARE_STREAM_CUSTOMER_CODE, CLOUDFLARE_STREAM_SIGNING_KEY_ID, CLOUDFLARE_STREAM_SIGNING_KEY_PEM (set all five or none)');
  if (storage.some(Boolean) && !storage.every(Boolean)) out.push('STORAGE_S3_ENDPOINT, STORAGE_S3_BUCKET, STORAGE_S3_ACCESS_KEY_ID, STORAGE_S3_SECRET_ACCESS_KEY (set all four or none)');
  if (twilio.some(Boolean) && !twilio.every(Boolean)) out.push('TWILIO_* (set all three or none)');
  if (!!env.REVIEW_SIGN_IN_PHONE !== !!env.REVIEW_SIGN_IN_CODE) out.push('REVIEW_SIGN_IN_PHONE, REVIEW_SIGN_IN_CODE (set both or neither)');
  if (env.REVIEW_SIGN_IN_CODE && guessable(env.REVIEW_SIGN_IN_CODE)) out.push('REVIEW_SIGN_IN_CODE (too easy to guess: no repeated or running digits, not 000000 or 123456)');
  if (env.APP_ENV !== 'local' && !twilio.every(Boolean)) out.push(`TWILIO_* (required in ${env.APP_ENV}: real WhatsApp codes only)`);
  if (env.NODE_ENV === 'production' && env.APP_ENV === 'local') out.push('APP_ENV (local is not allowed with NODE_ENV=production)');
  if (env.CORS_ORIGINS.split(',').some((o) => o.trim() === '*')) out.push('CORS_ORIGINS (list exact origins; * cannot carry the sign-in cookie)');
  if (!!env.RAZORPAY_KEY_ID !== !!env.RAZORPAY_KEY_SECRET) out.push('RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET (set both or neither)');
  if (env.APP_ENV === 'production' && env.RAZORPAY_KEY_ID?.startsWith('rzp_test_')) out.push('RAZORPAY_KEY_ID (test keys are not allowed in production)');
  if (env.DEV_CHECKOUT && env.APP_ENV !== 'local') out.push('DEV_CHECKOUT (allowed only with APP_ENV=local)');
  if (env.DEV_VOICE && env.APP_ENV !== 'local') out.push('DEV_VOICE (allowed only with APP_ENV=local)');
  if (!!env.GOOGLE_TTS_API_KEY !== !!env.GOOGLE_TTS_VOICE) out.push('GOOGLE_TTS_API_KEY, GOOGLE_TTS_VOICE (set both or neither: the voice is pinned, never defaulted)');
  if (env.ADMIN_MCP_ENABLED && env.APP_ENV !== 'local') {
    if (!env.PUBLIC_API_URL) out.push('PUBLIC_API_URL (required when ADMIN_MCP_ENABLED is on outside local)');
    if (!env.LEARNER_WEB_URL) out.push('LEARNER_WEB_URL (required when ADMIN_MCP_ENABLED is on outside local)');
  }
  if (env.REMINDERS_ENABLED && env.APP_ENV !== 'local' && !env.LEARNER_WEB_URL)
    out.push('LEARNER_WEB_URL (required when REMINDERS_ENABLED is on outside local: the reminder links to <LEARNER_WEB_URL>/today)');
  if (env.WAITLIST_ENABLED && (!env.WAITLIST_KEY || env.WEBSITE_API_KEY.length === 0)) out.push('WAITLIST_KEY, WEBSITE_API_KEY (required when WAITLIST_ENABLED is on)');
  return out;
}

/** A review code anyone would try first: one digit six times, or six digits running up or down. */
function guessable(code: string): boolean {
  const d = [...code].map(Number);
  const step = (k: number) => d.every((x, i) => i === 0 || x === (d[i - 1]! + k + 10) % 10);
  return step(0) || step(1) || step(-1);
}

/** Reads and validates the environment once, at boot. A missing key stops the process with its name. */
/**
 * A value that still starts with this is a placeholder waiting for the real key (set in Railway so the owner only has
 * to paste the value). It counts as not set, so a placeholder can never switch a vendor on.
 */
export const PLACEHOLDER = 'REPLACE_ME';

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const real = Object.fromEntries(Object.entries(source).filter(([, v]) => !v?.startsWith(PLACEHOLDER)));
  const parsed = Env.safeParse(real);
  if (!parsed.success) {
    const keys = parsed.error.issues.map((i) => i.path.join('.')).join(', ');
    throw new Error(`Invalid environment: ${keys}`);
  }
  const bad = problems(parsed.data);
  if (bad.length) throw new Error(`Invalid environment: ${bad.join(', ')}`);
  return parsed.data;
}

export const ENV = Symbol('ENV');

/** Whether admins may grant plans here (ADMIN_GRANTS_ENABLED; unset: everywhere but production). */
export const grantsEnabled = (env: Pick<Env, 'ADMIN_GRANTS_ENABLED' | 'APP_ENV'>): boolean => env.ADMIN_GRANTS_ENABLED ?? env.APP_ENV !== 'production';
