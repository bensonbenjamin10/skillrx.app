import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { color } from '@skillrx/tokens';
import { describe, expect, it } from 'vitest';

// Expo SDK 58 splits each web route into its own file by default. The first visit to a screen then waits for its file
// and the page is blank until it arrives: a white flash on every step (Benson, 11 Dec 2026). The app is small, so the
// web ships as one bundle and moving between screens never waits on the network for code.
describe('app.json', () => {
  it('ships the web app as one bundle (no per-route files, no blank screen between steps)', () => {
    const app = JSON.parse(readFileSync(join(__dirname, '..', 'app.json'), 'utf8')) as {
      expo: { plugins: Array<string | [string, Record<string, unknown>]> };
    };
    const router = app.expo.plugins.find((p) => (Array.isArray(p) ? p[0] : p) === 'expo-router');
    expect(Array.isArray(router) ? router[1].asyncRoutes : undefined).toBe(false);
  });
});

describe('public/index.html', () => {
  it('paints the app frame colour before the app starts, so a first load or reload is never white', () => {
    const html = readFileSync(join(__dirname, '..', 'public', 'index.html'), 'utf8').toLowerCase();
    expect(html).toContain(`background-color: ${color.frame.toLowerCase()};`);
  });
});
