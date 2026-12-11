// UX pass helper (docs/canon/05_DESIGN_GATE.md item 7). Walks the learner web app from Welcome through sign-in,
// onboarding, the taster, first win and Today, and prints, for each step, every frame where the page showed nothing
// (BLANK), only a loading skeleton (SKELETON), or Welcome when it wasn't asked for, plus page reloads.
//
// Needs a built web app (expo export --platform web) served at WEB, and a local API with APP_ENV=local and the dev code
// 000000 listing WEB in CORS_ORIGINS. Playwright comes from the cloud image: NODE_PATH=$(npm root -g).
//   WEB=http://localhost:8093 NODE_PATH=$(npm root -g) node tools/ux/transition-probe.cjs 390 844
// A pass: no BLANK line anywhere, Welcome only on the first step, "page loads 1".
const { chromium } = require('playwright');

const WEB = process.env.WEB || 'http://localhost:8093';
const W = Number(process.argv[2] || 390);
const H = Number(process.argv[3] || 844);
const OUT = process.env.OUT || '/tmp/ux-pass';
const phone = '97' + String(Date.now()).slice(-8);

function probe() {
  window.__ev = [];
  let last = null;
  const t0 = performance.now();
  const tick = () => {
    const text = ((document.body && document.body.innerText) || '').trim();
    const busy = document.querySelector('[aria-busy="true"]');
    const state = text.length < 5 ? (busy ? 'SKELETON' : 'BLANK') : text.includes('Your daily prescription') ? 'WELCOME' : 'ok';
    const key = state + location.pathname;
    if (key !== last) {
      window.__ev.push(`${Math.round(performance.now() - t0)}ms ${state} ${location.pathname}`);
      last = key;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

(async () => {
  require('node:fs').mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, timezoneId: 'Asia/Kolkata' });
  await ctx.addInitScript(probe);
  const p = await ctx.newPage();
  let loads = 0;
  p.on('load', () => loads++);
  let n = 0;
  let failed = false;
  const step = async (name, act) => {
    const from = await p.evaluate(() => window.__ev.length).catch(() => 0);
    try {
      await act();
    } catch (e) {
      console.log(name.padEnd(12), 'COULD NOT ACT:', String(e.message).split('\n')[0]);
      failed = true;
      return;
    }
    for (let i = 0; i < 3; i++) {
      await p.screenshot({ path: `${OUT}/${W}-${String(++n).padStart(2, '0')}-${name}-${i}.png` });
      await p.waitForTimeout(120);
    }
    await p.waitForTimeout(1500);
    const ev = await p.evaluate((k) => window.__ev.slice(k), from).catch(() => ['(page reloaded)']);
    if (ev.some((e) => e.includes('BLANK') || (name !== 'welcome' && e.includes('WELCOME')))) failed = true;
    console.log(name.padEnd(12), ev.join('  |  ') || '(no change)');
  };
  await step('welcome', () => p.goto(WEB + '/'));
  await step('get-started', () => p.getByText('Get started').click());
  await p.getByLabel('Mobile number').fill(phone);
  await step('send-code', () => p.getByRole('button', { name: 'Send code on WhatsApp' }).click());
  await step('enter-code', () => p.getByLabel('6-digit code').fill('000000'));
  await p.locator('input').first().fill('Dr Asha');
  await p.getByRole('radio', { name: /^PG aspirant/ }).click();
  await step('stage', () => p.getByRole('button', { name: 'Continue' }).click());
  await step('goal', () => p.getByRole('button', { name: /Start my taster topic/ }).click());
  await step('finish', () => p.getByRole('button', { name: 'Finish topic' }).click());
  await step('first-win', () => p.getByRole('button', { name: 'Not now' }).click());
  console.log('page loads', loads, '| frames in', OUT);
  await browser.close();
  console.log(failed || loads !== 1 ? 'UX PASS: FAIL' : 'UX PASS: ok');
  process.exit(failed || loads !== 1 ? 1 : 0);
})();
