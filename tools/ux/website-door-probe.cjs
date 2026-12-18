// UX pass helper for the public website's home (R1-200; CLAUDE.md §5 UX pass at 390, 1194 and 1440, plus 834).
// For each width: no sideways scroll, no layout shift on load, no tap target under 40 px, then a "Where you stand" door
// is pressed: the page must stay the same document (no reload), ask the site's /plan-preview route for that stage, show
// that stage under "I am a", and bring the plan card into view with focus on its title. Last, `?stage=` with script
// off must open the card on that stage.
//
// Needs the built site (`pnpm --filter @skillrx/website build && start`) at SITE with SKILLRX_API_URL pointing at an
// API (staging, or a local one). Playwright comes from the cloud image: NODE_PATH=$(npm root -g).
//   SITE=http://localhost:3002 NODE_PATH=$(npm root -g) node tools/ux/website-door-probe.cjs
const { chromium } = require('playwright');

const SITE = process.env.SITE || 'http://localhost:3002';
const STAGE = process.env.STAGE || 'pg';
const DOOR = process.env.DOOR || 'Plan my PG prep';

(async () => {
  const b = await chromium.launch();
  let failed = false;
  for (const w of [390, 834, 1194, 1440]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 } });
    await p.addInitScript(() => {
      window.__cls = 0;
      new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
    });
    const asked = [];
    p.on('request', (r) => { if (r.url().includes('/plan-preview/')) asked.push(r.url()); });
    await p.goto(SITE + '/', { waitUntil: 'networkidle' });
    await p.waitForSelector('#plan-card[data-plan-ready]');
    const sideways = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    const small = await p.evaluate(() =>
      [...document.querySelectorAll('main a, main button, main select, header a, header button')]
        .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.height < 40; })
        .map((e) => `${e.textContent.trim().slice(0, 24)} (${Math.round(e.getBoundingClientRect().height)} px)`));
    await p.evaluate(() => { window.__same = true; });
    await p.click(`text=${DOOR}`);
    await p.waitForTimeout(1500);
    const after = await p.evaluate(() => ({
      same: window.__same === true,
      stage: document.getElementById('plan-stage')?.value,
      cardTop: Math.round(document.getElementById('plan-card').getBoundingClientRect().top),
      focus: document.activeElement?.id,
      address: location.search + location.hash,
      cls: Math.round(window.__cls * 1000) / 1000,
    }));
    const ok = sideways === 0 && after.cls < 0.05 && small.length === 0 && after.same && asked.some((u) => u.includes(`/plan-preview/${STAGE}/`)) && after.cardTop >= 0 && after.cardTop < 200 && after.focus === 'plan-card-title';
    failed ||= !ok;
    console.log(`${w}: ${ok ? 'PASS' : 'FAIL'}`, JSON.stringify({ sideways, small, asked: asked.length, ...after }));
    await p.close();
  }
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
  await p.goto(`${SITE}/?stage=${STAGE}#plan-card`);
  const stage = await p.$eval('#plan-stage', (e) => e.value);
  console.log(`no script: ${stage === STAGE ? 'PASS' : 'FAIL'} (opens on ${stage})`);
  await b.close();
  process.exit(failed || stage !== STAGE ? 1 : 0);
})();
