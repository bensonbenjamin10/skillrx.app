import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { color } from '@skillrx/tokens';
import { afterEach, describe, expect, it, vi } from 'vitest';

type Config = { android?: Record<string, unknown>; name?: string };
const withEnv = createRequire(__filename)('../app.config.js') as (a: { config: Config }) => Config;

const appJson = JSON.parse(readFileSync(join(__dirname, '..', 'app.json'), 'utf8')) as {
  expo: { plugins: Array<string | [string, Record<string, unknown>]> };
};
/** A plugin's options as app.json gives them ({} for a plugin listed without options). */
function pluginOptions(name: string): Record<string, unknown> {
  const plugin = appJson.expo.plugins.find((p) => (Array.isArray(p) ? p[0] : p) === name);
  return Array.isArray(plugin) ? plugin[1] : {};
}

// Expo SDK 58 splits each web route into its own file by default. The first visit to a screen then waits for its file
// and the page is blank until it arrives: a white flash on every step (Benson, 11 Dec 2026). The app is small, so the
// web ships as one bundle and moving between screens never waits on the network for code.
describe('app.json', () => {
  it('ships the web app as one bundle (no per-route files, no blank screen between steps)', () => {
    expect(pluginOptions('expo-router').asyncRoutes).toBe(false);
  });
});

describe('public/index.html', () => {
  it('paints the app frame colour before the app starts, so a first load or reload is never white', () => {
    const html = readFileSync(join(__dirname, '..', 'public', 'index.html'), 'utf8').toLowerCase();
    expect(html).toContain(`background-color: ${color.frame.toLowerCase()};`);
  });
});

// The repo is public, so the Firebase Android config stays out of it: the build passes its path (app.config.js).
describe('app.config.js', () => {
  afterEach(() => vi.unstubAllEnvs());
  const base: Config = { name: 'SkillRx', android: { package: 'app.skillrx' } };

  it('leaves the config as app.json has it when no Firebase file is given', () => {
    vi.stubEnv('GOOGLE_SERVICES_JSON', '');
    expect(withEnv({ config: base })).toBe(base);
  });

  it('points the Android build at the Firebase file the build env names, keeping the rest', () => {
    vi.stubEnv('GOOGLE_SERVICES_JSON', 'C:/keys/skillrx-google-services.json');
    expect(withEnv({ config: base })).toEqual({ name: 'SkillRx', android: { package: 'app.skillrx', googleServicesFile: 'C:/keys/skillrx-google-services.json' } });
  });

  function onEas(profile: string, platform: string, keys: Record<string, string> = {}) {
    const unset = { GOOGLE_SERVICES_JSON: '', EXPO_PUBLIC_REVENUECAT_ANDROID_KEY: '', EXPO_PUBLIC_REVENUECAT_IOS_KEY: '' };
    for (const [key, value] of Object.entries({ ...unset, EAS_BUILD_PROFILE: profile, EAS_BUILD_PLATFORM: platform, ...keys })) vi.stubEnv(key, value);
    return () => withEnv({ config: base });
  }

  it('stops a production store build that would sell no plan or get no push, naming what is missing', () => {
    expect(onEas('production', 'android')).toThrow('GOOGLE_SERVICES_JSON and EXPO_PUBLIC_REVENUECAT_ANDROID_KEY');
    expect(onEas('production', 'android', { GOOGLE_SERVICES_JSON: '/f.json' })).toThrow('set EXPO_PUBLIC_REVENUECAT_ANDROID_KEY in');
    expect(onEas('production', 'android', { GOOGLE_SERVICES_JSON: '/f.json', EXPO_PUBLIC_REVENUECAT_ANDROID_KEY: ' ' })).toThrow('set EXPO_PUBLIC_REVENUECAT_ANDROID_KEY in');
    expect(onEas('production', 'ios')).toThrow('set EXPO_PUBLIC_REVENUECAT_IOS_KEY in');
  });

  it('lets a complete production build through, and never stops a preview or local build', () => {
    expect(onEas('production', 'android', { GOOGLE_SERVICES_JSON: '/f.json', EXPO_PUBLIC_REVENUECAT_ANDROID_KEY: 'k' })).not.toThrow();
    expect(onEas('production', 'ios', { EXPO_PUBLIC_REVENUECAT_IOS_KEY: 'k' })).not.toThrow();
    expect(onEas('preview', 'android')).not.toThrow();
    expect(onEas('production', '')).not.toThrow();
    expect(onEas('', '')).not.toThrow();
  });
});

// Android draws a notification's small icon from its alpha only: a full-colour icon shows as a white square.
describe('notification icon', () => {
  it('is a 96 x 96 PNG with transparency, tinted the brand teal', () => {
    const { icon, color: tint } = pluginOptions('expo-notifications');
    expect(tint).toBe(color.teal);
    expect(typeof icon).toBe('string');
    const png = readFileSync(join(__dirname, '..', String(icon)));
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([96, 96]);
    expect(png[25]).toBe(6); // colour type 6: RGBA
  });
});
