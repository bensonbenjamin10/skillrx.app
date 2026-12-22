// UX pass helper (docs/canon/05_DESIGN_GATE.md item 7). Walks the learner web app from the opening (stage, exam, her
// plan, save, the code; ADR-0034) to the taster, first win and Today, then the tabs (Today, Library, Path, a note and back), and prints, for each
// step, every frame where the page showed nothing
// (BLANK), only a loading skeleton (SKELETON), or the opening (WELCOME) when it wasn't asked for, plus page reloads. On the Library it
// also presses Page Down, once as the tab opens and once after a click on the page: the page must move (ADR-0017).
//
// Needs a built web app (expo export --platform web) served at WEB, and a local API with APP_ENV=local and the dev code
// 000000 listing WEB in CORS_ORIGINS. Playwright comes from the cloud image: NODE_PATH=$(npm root -g).
//   WEB=http://localhost:8093 NODE_PATH=$(npm root -g) node tools/ux/transition-probe.cjs 390 844
// SLOW=1 throttles the network (150 ms, 4 Mbps) to show what a doctor on a phone network waits through.
// A pass: no BLANK or WHITE frame anywhere, Welcome only where it was asked for. Frames are saved for a visual look
// (jumps, layout shift, focus, copy): the probe catches blanks, not taste.
const { chromium } = require('playwright');

const WEB = process.env.WEB || 'http://localhost:8093';
const W = Number(process.argv[2] || 390);
const H = Number(process.argv[3] || 844);
const OUT = process.env.OUT || '/tmp/ux-pass';
const phone = '97' + String(Date.now()).slice(-8);

function probe() {
  window.__ev = [];
  let last = null;
  let drawn = false;
  const t0 = performance.now();
  const tick = () => {
    const text = ((document.body && document.body.innerText) || '').trim();
    const busy = document.querySelector('[aria-busy="true"]');
    const bg = document.body ? getComputedStyle(document.body).backgroundColor : '';
    const white = bg === 'rgb(255, 255, 255)' || bg === 'rgba(0, 0, 0, 0)';
    // Until this page load has drawn anything, an empty page on the frame colour is the app starting: one calm colour,
    // no flash. Once something has been drawn, an empty page is a BLANK: the doctor saw the screen go away.
    if (text.length >= 5) drawn = true;
    const starting = !white && !drawn;
    const state = text.length < 5 ? (busy ? 'SKELETON' : white ? 'WHITE' : starting ? 'STARTING' : 'BLANK') : text.includes('See your plan before you sign up') ? 'WELCOME' : 'ok';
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
  if (process.env.SLOW) {
    const cdp = await ctx.newCDPSession(p);
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 500000, uploadThroughput: 250000 });
  }
  let loads = 0;
  p.on('load', () => loads++);
  let n = 0;
  let failed = false;
  // welcomeOk: Welcome is the expected screen for this step (the first visit), not a detour.
  const step = async (name, act, welcomeOk = false) => {
    // Each step reads only its own frames; a page load starts a fresh list from its first frame.
    await p.evaluate(() => (window.__ev = [])).catch(() => undefined);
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
    const ev = await p.evaluate(() => window.__ev).catch(() => ['(could not read frames)']);
    if (ev.some((e) => /BLANK|WHITE/.test(e) || (!welcomeOk && e.includes('WELCOME')))) failed = true;
    console.log(name.padEnd(12), ev.join('  |  ') || '(no change)');
  };
  await step('welcome', () => p.goto(WEB + '/'), true);
  // The opening (ADR-0034): stage, exam and time, her plan, then name and number; the code saves it and opens the note.
  await p.getByRole('radio', { name: /^PG aspirant/ }).click();
  await step('stage', () => p.getByRole('button', { name: 'Continue' }).click());
  await step('exam', () => p.getByRole('button', { name: 'See my plan' }).click());
  await step('plan', () => p.getByRole('button', { name: 'Save my plan' }).first().click());
  await p.getByLabel('What should Rx call you? Optional.').fill('Dr Asha');
  await p.getByLabel('Mobile number').fill(phone);
  await step('send-code', () => p.getByRole('button', { name: 'Send code on WhatsApp' }).click());
  await step('enter-code', () => p.getByLabel('6-digit code').fill('000000'));
  // The note is flung to its end, so the end asks (ADR-0035 §4); the first finish ever leads on to the first win.
  await step('finish', async () => {
    const read = p.getByRole('button', { name: 'Mark as read' });
    await p.mouse.move(W / 2, H / 2);
    for (let i = 0; i < 40 && !(await read.count()); i++) {
      await p.mouse.wheel(0, 2000);
      await p.waitForTimeout(100);
    }
    await read.click();
  });
  await step('to-first-win', () => p.getByRole('button', { name: 'Continue' }).click());
  await step('first-win', () => p.getByRole('button', { name: 'Not now' }).click());
  await step('reload-today', () => p.reload());
  // The tabs (R1-36): Today → Library → Back → Library → a note → Back → Today. No blank frame, no page load, and
  // the browser's Back after a tab click stays in SkillRx.
  const tab = (name) => p.getByRole('link', { name, exact: true }).first();
  const at = (path, what) => {
    if (new URL(p.url()).pathname === path) return;
    console.log(what.padEnd(12), 'EXPECTED', path, 'GOT', new URL(p.url()).pathname);
    failed = true;
  };
  await step('library', () => tab('Library').click());
  at('/library', 'library');
  await step('tab-back', () => p.goBack());
  at('/today', 'tab-back');
  await step('library-2', () => tab('Library').click());
  // Scroll keys (ADR-0017): the page in front scrolls from the keyboard as soon as a tab opens it, and after a click on
  // it. Not tried (and said so) where the page fits its window.
  const scroller = () =>
    p.evaluate(() => {
      // The page in front: the pages behind it stay in the document, not drawn.
      let e = [...document.querySelectorAll('main, [role="main"]')].filter((m) => m.getClientRects().length && getComputedStyle(m).visibility !== 'hidden').pop();
      while (e && !/auto|scroll/.test(getComputedStyle(e).overflowY)) e = e.parentElement;
      return e ? { top: e.scrollTop, more: e.scrollHeight - e.clientHeight } : null;
    });
  const keysScroll = async (name, before) => {
    const from = await scroller();
    if (!from || from.more < 40) return console.log(name.padEnd(12), '(the page fits its window: not tried)');
    await before();
    await p.keyboard.press('PageDown');
    await p.waitForTimeout(400);
    const to = await scroller();
    if (to && to.top > from.top) console.log(name.padEnd(12), 'Page Down moved the page by', Math.round(to.top - from.top));
    else {
      console.log(name.padEnd(12), 'PAGE DOWN DID NOT MOVE THE PAGE');
      failed = true;
    }
    await p.keyboard.press('Home');
    await p.waitForTimeout(300);
  };
  // In a lower window, so a new doctor's short Library is still taller than it (560: the island stays held).
  await p.setViewportSize({ width: W, height: Math.min(H, 560) });
  await p.waitForTimeout(300);
  await keysScroll('keys-arrive', async () => undefined);
  await keysScroll('keys-click', () => p.getByRole('heading', { level: 1 }).last().click());
  await p.setViewportSize({ width: W, height: H });
  await p.waitForTimeout(300);
  // Beside the open note (R1-265) its button opens it; beside the parts a note's row does. On a phone (R1-264) the
  // Library lists the parts: a part opens on its own page, and its row opens the note.
  const pane = p.getByRole('button', { name: /^(Read|Resume|Read again): / });
  const row = p.getByRole('button', { name: /Chapter \d+\.$/ });
  const part = p.getByRole('button', { name: /^Part \d+, .* notes? read/ });
  const seen = async (l) => (await l.filter({ visible: true }).count()) > 0;
  const press = (l) => l.filter({ visible: true }).first().click();
  let back = '/library';
  if (!(await seen(pane)) && !(await seen(row)) && (await seen(part))) {
    await step('open-part', () => press(part));
    back = new URL(p.url()).pathname;
  }
  if ((await seen(pane)) || (await seen(row))) {
    await step('open-note', async () => press((await seen(pane)) ? pane : row));
    await step('note-back', () => p.goBack());
    at(back, 'note-back');
    if (back !== '/library') {
      await step('part-back', () => p.goBack());
      at('/library', 'part-back');
    }
  } else console.log('open-note'.padEnd(12), '(no notes listed for this doctor: skipped)');
  // The Path (R1-37): Library → Path → a note of this week → Back → Today.
  await step('path', () => tab('Path').click());
  at('/path', 'path');
  const week = p.getByRole('button', { name: /\. (Today, |Continue, |About \d+ min)/ });
  if (await week.count()) {
    await step('path-note', () => week.first().click());
    await step('path-back', () => p.goBack());
    at('/path', 'path-back');
  } else console.log('path-note'.padEnd(12), '(no unread note in this week: skipped)');
  await step('today-tab', () => tab('Today').click());
  at('/today', 'today-tab');
  // The same doctor in a new browser: sign in goes straight to Today, never through Welcome after the code.
  const again = await browser.newContext({ viewport: { width: W, height: H }, timezoneId: 'Asia/Kolkata' });
  await again.addInitScript(probe);
  const pp = await again.newPage();
  await pp.goto(WEB + '/');
  await pp.getByText('I have an account').click();
  await pp.getByLabel('Mobile number').fill(phone);
  await pp.getByRole('button', { name: 'Send code on WhatsApp' }).click();
  await pp.waitForTimeout(1500);
  await pp.evaluate(() => (window.__ev = []));
  await pp.getByLabel('6-digit code').fill('000000');
  await pp.waitForTimeout(2500);
  const evAgain = await pp.evaluate(() => window.__ev);
  if (evAgain.some((e) => /BLANK|WHITE|WELCOME/.test(e)) || !pp.url().endsWith('/today')) failed = true;
  console.log('returning'.padEnd(12), evAgain.join('  |  '));
  // Unchanged from the first walk: one page load, plus the reload step's own.
  console.log('page loads', loads, '| frames in', OUT);
  await browser.close();
  const ok = !failed && loads === 2;
  console.log(ok ? 'UX PASS: ok' : 'UX PASS: FAIL');
  process.exit(ok ? 0 : 1);
})();
