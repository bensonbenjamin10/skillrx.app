import { describe, expect, it } from 'vitest';
import { grantsEnabled, loadEnv } from './env';
import { ReviewVerificationAdapter } from '../adapters/review/review-verification.adapter';
import { verificationFor } from '../adapters/verification.provider';

const base = { DATABASE_URL: 'postgres://x/y', JWT_SECRET: 's'.repeat(32), APP_ENV: 'local' };
const twilio = { TWILIO_ACCOUNT_SID: 'AC1', TWILIO_AUTH_TOKEN: 't', TWILIO_VERIFY_SERVICE_SID: 'VA1' };

describe('loadEnv', () => {
  it('needs a JWT secret of at least 32 characters', () => {
    expect(() => loadEnv({ ...base, JWT_SECRET: 'short' })).toThrow(/JWT_SECRET/);
  });
  it('fails closed: no APP_ENV does not boot, and NODE_ENV=production cannot run as local', () => {
    const { APP_ENV: _, ...noAppEnv } = base;
    expect(() => loadEnv({ ...noAppEnv, NODE_ENV: 'production' })).toThrow(/APP_ENV/);
    expect(() => loadEnv({ ...base, NODE_ENV: 'production' })).toThrow(/APP_ENV/);
  });
  it('STAGES_OPEN: residents and practising doctors unless it says otherwise, never without residents, only real stages', () => {
    for (const unset of [undefined, '', ' ']) expect(loadEnv({ ...base, STAGES_OPEN: unset }).STAGES_OPEN).toEqual(['resident', 'practice']);
    expect(loadEnv({ ...base, STAGES_OPEN: 'resident, practice,pg' }).STAGES_OPEN).toEqual(['resident', 'practice', 'pg']);
    for (const bad of ['pg', 'resident,intern']) expect(() => loadEnv({ ...base, STAGES_OPEN: bad })).toThrow(/STAGES_OPEN/);
  });
  it('requires Twilio in production', () => {
    expect(() => loadEnv({ ...base, APP_ENV: 'production' })).toThrow(/required in production/);
    expect(loadEnv({ ...base, ...twilio, APP_ENV: 'production' }).APP_ENV).toBe('production');
  });
  it('requires all three Twilio keys or none', () => {
    expect(() => loadEnv({ ...base, TWILIO_ACCOUNT_SID: 'AC1' })).toThrow(/all three/);
  });
  it('requires Twilio in staging: no dev code outside local', () => {
    expect(() => loadEnv({ ...base, APP_ENV: 'staging' })).toThrow(/required in staging/);
    expect(loadEnv({ ...base, ...twilio, APP_ENV: 'staging' }).APP_ENV).toBe('staging');
    // A stale DEV_VERIFICATION_CODE left in a deploy's settings is not a key any more: it switches nothing on.
    expect(() => loadEnv({ ...base, APP_ENV: 'staging', DEV_VERIFICATION_CODE: '314159' })).toThrow(/required in staging/);
  });
  it('store review sign-in: one number and one code, both or neither, never instead of Twilio', () => {
    const review = { REVIEW_SIGN_IN_PHONE: '+919400000001', REVIEW_SIGN_IN_CODE: '271828' };
    expect(() => loadEnv({ ...base, REVIEW_SIGN_IN_PHONE: '+919400000001' })).toThrow(/both or neither/);
    expect(() => loadEnv({ ...base, REVIEW_SIGN_IN_CODE: '271828' })).toThrow(/both or neither/);
    expect(() => loadEnv({ ...base, ...review, REVIEW_SIGN_IN_PHONE: '9400000001' })).toThrow(/REVIEW_SIGN_IN_PHONE/);
    expect(() => loadEnv({ ...base, ...review, REVIEW_SIGN_IN_CODE: '12345' })).toThrow(/REVIEW_SIGN_IN_CODE/);
    for (const easy of ['000000', '111111', '123456', '654321', '890123']) expect(() => loadEnv({ ...base, ...review, REVIEW_SIGN_IN_CODE: easy })).toThrow(/too easy/);
    expect(() => loadEnv({ ...base, ...review, APP_ENV: 'staging' })).toThrow(/required in staging/);
    const on = loadEnv({ ...base, ...twilio, ...review, APP_ENV: 'production' });
    expect(verificationFor(on)).toBeInstanceOf(ReviewVerificationAdapter);
    // A number sign-in would rewrite (a leading 0) or refuse (not a mobile) could never match: boot refuses it.
    for (const n of ['+9109400000001', '+15555550100', '+447700900123'])
      expect(() => verificationFor(loadEnv({ ...base, ...twilio, ...review, REVIEW_SIGN_IN_PHONE: n, APP_ENV: 'production' }))).toThrow(/REVIEW_SIGN_IN_PHONE/);
    expect(verificationFor(loadEnv({ ...base, ...twilio, APP_ENV: 'production' })).constructor.name).toBe('TwilioVerifyAdapter');
    expect(verificationFor(loadEnv({ ...base, REVIEW_SIGN_IN_PHONE: '', REVIEW_SIGN_IN_CODE: '' })).constructor.name).toBe('DevVerificationAdapter');
  });
  it('treats REPLACE_ME placeholders as not set, so they never switch Twilio on', () => {
    const env = loadEnv({
      ...base,
      TWILIO_ACCOUNT_SID: 'REPLACE_ME',
      TWILIO_AUTH_TOKEN: 'REPLACE_ME',
      TWILIO_VERIFY_SERVICE_SID: 'REPLACE_ME',
      GEMINI_API_KEY: 'REPLACE_ME_from_medico_core',
    });
    expect(env.TWILIO_ACCOUNT_SID).toBeUndefined();
    expect(env.GEMINI_API_KEY).toBeUndefined();
    // Outside local, placeholders are not Twilio, so the deploy refuses to boot rather than run without real codes.
    expect(() => loadEnv({ ...base, APP_ENV: 'staging', TWILIO_ACCOUNT_SID: 'REPLACE_ME', TWILIO_AUTH_TOKEN: 'REPLACE_ME', TWILIO_VERIFY_SERVICE_SID: 'REPLACE_ME' })).toThrow(/required in staging/);
  });
  it('reads ADMIN_PHONES as a list of E.164 phones and refuses anything else', () => {
    expect(loadEnv(base).ADMIN_PHONES).toEqual([]);
    expect(loadEnv({ ...base, ADMIN_PHONES: ' +15555550101, +15555550102 ,' }).ADMIN_PHONES).toEqual(['+15555550101', '+15555550102']);
    expect(() => loadEnv({ ...base, ADMIN_PHONES: '9800000001' })).toThrow(/ADMIN_PHONES/);
  });

  it('reads CONTENT_ASSET_HOSTS as lowercase hostnames; empty means none', () => {
    expect(loadEnv(base).CONTENT_ASSET_HOSTS).toEqual([]);
    expect(loadEnv({ ...base, CONTENT_ASSET_HOSTS: 'Upload.Wikimedia.org, assets.example.org,' }).CONTENT_ASSET_HOSTS).toEqual(['upload.wikimedia.org', 'assets.example.org']);
    expect(() => loadEnv({ ...base, CONTENT_ASSET_HOSTS: 'https://x.org' })).toThrow(/CONTENT_ASSET_HOSTS/);
  });
  it('keeps the admin connector off unless switched on, and needs public URLs to switch it on outside local', () => {
    const off = loadEnv(base);
    expect([off.ADMIN_MCP_ENABLED, off.ADMIN_MCP_WRITES_ENABLED]).toEqual([false, false]);
    expect(loadEnv({ ...base, ADMIN_MCP_ENABLED: 'true' }).ADMIN_MCP_ENABLED).toBe(true);
    expect(() => loadEnv({ ...base, ADMIN_MCP_ENABLED: 'yes' })).toThrow(/ADMIN_MCP_ENABLED/);
    const staging = { ...base, APP_ENV: 'staging', ...twilio, ADMIN_MCP_ENABLED: 'true' };
    expect(() => loadEnv(staging)).toThrow(/PUBLIC_API_URL.*LEARNER_WEB_URL/);
    const urls = { PUBLIC_API_URL: 'https://api.example.test', LEARNER_WEB_URL: 'https://app.example.test' };
    expect(loadEnv({ ...staging, ...urls }).PUBLIC_API_URL).toBe('https://api.example.test');
  });
  it('web checkout: Razorpay keys together or not at all; placeholders are unset; the dev gateway only locally', async () => {
    const { paymentsFor } = await import('../adapters/payments.provider');
    expect(() => loadEnv({ ...base, RAZORPAY_KEY_ID: 'rzp_test_1' })).toThrow(/RAZORPAY_KEY_ID/);
    const placeholders = loadEnv({ ...base, RAZORPAY_KEY_ID: 'REPLACE_ME', RAZORPAY_KEY_SECRET: 'REPLACE_ME' });
    expect(paymentsFor(placeholders)).toBeNull();
    expect(paymentsFor(loadEnv({ ...base, RAZORPAY_KEY_ID: 'rzp_test_1', RAZORPAY_KEY_SECRET: 's' }))?.constructor.name).toBe('RazorpayPaymentsAdapter');
    expect(paymentsFor(loadEnv({ ...base, DEV_CHECKOUT: 'true' }))?.constructor.name).toBe('DevPaymentsAdapter');
    expect(() => loadEnv({ ...base, APP_ENV: 'staging', ...twilio, DEV_CHECKOUT: 'true' })).toThrow(/DEV_CHECKOUT/);
  });
  it('plan grants (R1-185): on everywhere but production unless ADMIN_GRANTS_ENABLED says so outright', () => {
    const on = (extra: Record<string, string>) => grantsEnabled(loadEnv({ ...base, ...twilio, ...extra }));
    expect([on({}), on({ APP_ENV: 'staging' }), on({ APP_ENV: 'production' })]).toEqual([true, true, false]);
    expect([on({ APP_ENV: 'staging', ADMIN_GRANTS_ENABLED: 'false' }), on({ APP_ENV: 'production', ADMIN_GRANTS_ENABLED: 'true' }), on({ APP_ENV: 'production', ADMIN_GRANTS_ENABLED: '' })]).toEqual([false, true, false]);
    expect(() => loadEnv({ ...base, ADMIN_GRANTS_ENABLED: 'yes' })).toThrow(/ADMIN_GRANTS_ENABLED/);
  });
  it('Listen: the recorder is on by default; the dev voice binds only locally and is refused elsewhere', async () => {
    const { voicesFor } = await import('../adapters/voice.provider');
    const env = loadEnv(base);
    expect([env.LISTEN_RECORDER_ENABLED, env.LISTEN_DAILY_CHARS_STANDARD, env.LISTEN_MAX_SECTION_CHARS, env.DEV_VOICE]).toEqual([true, 1_000_000, 20_000, false]);
    expect(voicesFor(env)).toEqual({ standard: null, teacher: null });
    expect(voicesFor(loadEnv({ ...base, DEV_VOICE: 'true' })).standard?.constructor.name).toBe('DevVoice');
    expect(() => loadEnv({ ...base, APP_ENV: 'staging', ...twilio, DEV_VOICE: 'true' })).toThrow(/DEV_VOICE/);
  });
  it('Listen: Google binds the Standard voice with its key and a pinned voice; placeholders are unset; it wins over the dev voice', async () => {
    const { voicesFor } = await import('../adapters/voice.provider');
    const google = { GOOGLE_TTS_API_KEY: 'AIza-test', GOOGLE_TTS_VOICE: 'en-IN-Neural2-A' };
    const staging = { ...base, APP_ENV: 'staging', ...twilio };
    const bound = voicesFor(loadEnv({ ...staging, ...google })).standard;
    expect([bound?.constructor.name, bound?.key(null)]).toEqual(['GoogleTtsVoice', 'google:en-IN-Neural2-A:1.00:mp3-24000']);
    expect(voicesFor(loadEnv({ ...staging, ...google, GOOGLE_TTS_SPEAKING_RATE: '0.9' })).standard?.key(null)).toBe('google:en-IN-Neural2-A:0.90:mp3-24000');
    expect(voicesFor(loadEnv({ ...base, ...google, DEV_VOICE: 'true' })).standard?.constructor.name).toBe('GoogleTtsVoice');
    // No key, a placeholder, or no voice: no Standard voice (the voice is never defaulted).
    expect(voicesFor(loadEnv(staging)).standard).toBeNull();
    expect(voicesFor(loadEnv({ ...staging, GOOGLE_TTS_API_KEY: 'REPLACE_ME', GOOGLE_TTS_VOICE: '' })).standard).toBeNull();
    expect(() => loadEnv({ ...staging, GOOGLE_TTS_API_KEY: 'AIza-test' })).toThrow(/GOOGLE_TTS_VOICE/);
    expect(() => loadEnv({ ...staging, ...google, GOOGLE_TTS_VOICE: 'en-IN-Chirp3-HD-Achernar' })).toThrow(/GOOGLE_TTS_VOICE/);
    expect(() => loadEnv({ ...staging, ...google, GOOGLE_TTS_SPEAKING_RATE: '3' })).toThrow(/GOOGLE_TTS_SPEAKING_RATE/);
  });
  it('refuses Razorpay test keys in production; staging may use them', () => {
    const prod = { ...base, ...twilio, APP_ENV: 'production' };
    expect(() => loadEnv({ ...prod, RAZORPAY_KEY_ID: 'rzp_test_1', RAZORPAY_KEY_SECRET: 's' })).toThrow(/test keys are not allowed in production/);
    expect(loadEnv({ ...prod, RAZORPAY_KEY_ID: 'rzp_live_1', RAZORPAY_KEY_SECRET: 's' }).RAZORPAY_KEY_ID).toBe('rzp_live_1');
    expect(loadEnv({ ...base, APP_ENV: 'staging', ...twilio, RAZORPAY_KEY_ID: 'rzp_test_1', RAZORPAY_KEY_SECRET: 's' }).APP_ENV).toBe('staging');
  });
  it('reminders are off by default; on outside local they need the learner web URL; WhatsApp keys never block boot', () => {
    expect(loadEnv(base).REMINDERS_ENABLED).toBe(false);
    const staging = { ...base, APP_ENV: 'staging', ...twilio, REMINDERS_ENABLED: 'true' };
    expect(() => loadEnv(staging)).toThrow(/LEARNER_WEB_URL/);
    const on = loadEnv({ ...staging, LEARNER_WEB_URL: 'https://app.example.test', TWILIO_WHATSAPP_FROM: 'whatsapp:+14155238886' });
    expect([on.REMINDERS_ENABLED, on.TWILIO_REMINDER_CONTENT_SID]).toEqual([true, undefined]);
    expect(() => loadEnv({ ...base, TWILIO_REMINDER_CONTENT_SID: 'nope' })).toThrow(/TWILIO_REMINDER_CONTENT_SID/);
    expect(loadEnv({ ...base, TWILIO_REMINDER_CONTENT_SID: 'REPLACE_ME' }).TWILIO_REMINDER_CONTENT_SID).toBeUndefined();
  });
  it("the website's demo: off without a key; a key is 32 characters or more, two at most; the day's ceiling is 500 unless set", () => {
    const key = 'k'.repeat(32);
    expect(loadEnv(base)).toMatchObject({ WEBSITE_API_KEY: [], ASK_DEMO_PER_DAY: 500, ASK_DEMO_PURGE_ENABLED: true });
    expect(loadEnv({ ...base, WEBSITE_API_KEY: '', ASK_DEMO_PER_DAY: '' })).toMatchObject({ WEBSITE_API_KEY: [], ASK_DEMO_PER_DAY: 500 });
    expect(loadEnv({ ...base, WEBSITE_API_KEY: ` ${key} , ${key}2 `, ASK_DEMO_PER_DAY: '0' })).toMatchObject({ WEBSITE_API_KEY: [key, `${key}2`], ASK_DEMO_PER_DAY: 0 });
    // A placeholder waiting for the real key never switches the route on.
    expect(loadEnv({ ...base, WEBSITE_API_KEY: 'REPLACE_ME_with_a_long_random_value_0123456789' }).WEBSITE_API_KEY).toEqual([]);
    expect(() => loadEnv({ ...base, WEBSITE_API_KEY: 'k'.repeat(31) })).toThrow(/WEBSITE_API_KEY/);
    expect(() => loadEnv({ ...base, WEBSITE_API_KEY: `${key},short` })).toThrow(/WEBSITE_API_KEY/);
    expect(() => loadEnv({ ...base, WEBSITE_API_KEY: `${key},${key}2,${key}3` })).toThrow(/WEBSITE_API_KEY/);
    expect(() => loadEnv({ ...base, ASK_DEMO_PER_DAY: '-1' })).toThrow(/ASK_DEMO_PER_DAY/);
    expect(() => loadEnv({ ...base, ASK_DEMO_PER_DAY: '20000' })).toThrow(/ASK_DEMO_PER_DAY/);
  });
  it("takes an empty SESSION_HINT_DOMAIN as no hint, and refuses one that is not a host name", () => {
    expect(loadEnv({ ...base, SESSION_HINT_DOMAIN: '' }).SESSION_HINT_DOMAIN).toBeUndefined();
    expect(loadEnv({ ...base, SESSION_HINT_DOMAIN: 'skillrx.app' }).SESSION_HINT_DOMAIN).toBe('skillrx.app');
    expect(() => loadEnv({ ...base, SESSION_HINT_DOMAIN: 'https://skillrx.app' })).toThrow(/SESSION_HINT_DOMAIN/);
  });
  it("keeps the website's waitlist off unless it has its own key and the site's key", () => {
    const key = Buffer.alloc(32, 1).toString('base64');
    const site = 'k'.repeat(40);
    expect(loadEnv(base).WAITLIST_ENABLED).toBe(false);
    expect(() => loadEnv({ ...base, WAITLIST_ENABLED: 'true', WEBSITE_API_KEY: site })).toThrow(/WAITLIST_KEY/);
    expect(() => loadEnv({ ...base, WAITLIST_ENABLED: 'true', WAITLIST_KEY: key })).toThrow(/WEBSITE_API_KEY/);
    expect(() => loadEnv({ ...base, WAITLIST_KEY: 'too-short' })).toThrow(/WAITLIST_KEY/);
    expect(loadEnv({ ...base, WAITLIST_ENABLED: 'true', WAITLIST_KEY: key, WEBSITE_API_KEY: site }).WAITLIST_ENABLED).toBe(true);
  });
});
