/**
 * Walks the public website as a visitor does, at the four widths of the drawing, and fails on: a page wider than the
 * screen, a layout jump, an error in the console, a reload between steps, or a step that does not answer.
 *
 *   SITE=http://localhost:3002 node tools/ux/website-probe.cjs
 *
 * The site must be built (`next build`, `next start`) and reach an API with notes and updates. With SKILLRX_PEN=on the
 * pen pad is walked too. Pictures go to $OUT when it is set.
 */
const { chromium } = require('playwright');

const SITE = process.env.SITE || 'http://localhost:3002';
const SIZES = [[390, 844], [834, 1194], [1194, 834], [1440, 900]];
/** More layout shift than this is a jump the eye sees (Google's "good" is 0.1). */
const SHIFT = 0.05;
const failures = [];

async function walk(browser, [width, height]) {
  const page = await browser.newPage({ viewport: { width, height } });
  page.setDefaultTimeout(5000);
  const fail = (what) => failures.push(`${width}: ${what}`);
  const expect = async (what, locator) => (await locator.first().waitFor({ timeout: 5000 }).then(() => true, () => false)) || fail(what);
  page.on('pageerror', (e) => fail(`error: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && fail(`console: ${m.text()}`));
  await page.addInitScript(() => {
    window.__shift = 0;
    new PerformanceObserver((l) => l.getEntries().forEach((e) => !e.hadRecentInput && (window.__shift += e.value))).observe({ type: 'layout-shift', buffered: true });
  });
  const settle = async (where) => {
    await page.waitForTimeout(300);
    const { wide, shift } = await page.evaluate(() => ({ wide: document.documentElement.scrollWidth - document.documentElement.clientWidth, shift: window.__shift }));
    if (wide > 0) fail(`${where} is ${wide} px wider than the screen`);
    if (shift > SHIFT) fail(`${where} jumped (${shift.toFixed(3)})`);
    if (process.env.OUT) await page.screenshot({ path: `${process.env.OUT}/${where.replace(/\W+/g, '-')}-${width}.png`, fullPage: true });
  };
  const scrollThrough = () =>
    page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight / 2) {
        scrollTo({ top: y, behavior: 'instant' });
        await new Promise((r) => setTimeout(r, 60));
      }
      scrollTo({ top: 0, behavior: 'instant' });
    });

  await page.goto(SITE, { waitUntil: 'load' });
  await page.evaluate(() => (window.__same = true));
  await scrollThrough();
  await settle('home');

  const note = page.getByRole('tabpanel');
  await note.getByRole('button', { name: /^A/ }).click();
  await expect('a wrong pick is explained', note.getByText('Why A felt right.'));
  await page.getByRole('tab', { name: 'Surgery' }).click();
  await expect('another subject opens its own question', note.getByRole('button', { name: /^A/, disabled: false }));

  const plan = page.locator('#plan');
  const verdict = plan.locator('p[aria-live]');
  const before = await verdict.innerText();
  await plan.getByRole('button', { name: '15 min' }).click();
  if ((await verdict.innerText()) === before) fail('another daily time leaves the plan as it was');
  await plan.getByLabel('Specialty').selectOption('general-surgery');
  await expect('another specialty lays its own plan', verdict.filter({ hasText: 'Surgery' }));

  const inside = page.locator('#inside');
  const marks = await inside.locator('mark').count();
  await inside.locator('[data-line="1"]').click();
  if ((await inside.locator('mark').count()) <= marks) fail('a tapped line is not marked');
  await inside.getByRole('button', { name: 'Show the answer' }).click();
  await expect('the film is explained', inside.getByText('Sigmoid volvulus'));
  await inside.getByRole('button', { name: 'No', exact: true }).click();
  await expect('the decision has an outcome', inside.getByRole('button', { name: 'Start again' }));

  if (await page.locator('#pen').count()) {
    await page.getByRole('button', { name: 'Undo' }).scrollIntoViewIfNeeded();
    const sheet = await page.locator('#pen svg[class*=ink]').boundingBox();
    await page.mouse.move(sheet.x + 40, sheet.y + 40);
    await page.mouse.down();
    await page.mouse.move(sheet.x + 160, sheet.y + 80, { steps: 8 });
    await page.mouse.up();
    if ((await page.locator('#pen svg[class*=ink] path').count()) !== 1) fail('the pen draws nothing');
    await page.getByRole('button', { name: 'Undo' }).click();
    if (await page.locator('#pen svg[class*=ink] path').count()) fail('Undo leaves the stroke');
  }

  const film = page.getByRole('button', { name: /^Scene 3 of/ });
  if (await film.count()) {
    await film.scrollIntoViewIfNeeded();
    await film.click();
    if ((await film.getAttribute('aria-current')) !== 'step') fail('a film’s bar does not open its scene');
  }
  if (!(await page.evaluate(() => window.__same))) fail('the home page reloaded during the walk');
  await settle('home, used');

  if (width < 1024) await page.getByRole('button', { name: 'Menu' }).click();
  await page.locator('header').getByRole('link', { name: 'All notes' }).locator('visible=true').click();
  await page.waitForURL('**/notes');
  await settle('notes');
  await page.getByLabel('Find a note').fill('PPH');
  await expect('a short name finds its note', page.getByText(/^\d+ notes? for “PPH”$/));

  await page.goto(`${SITE}/updates`);
  await settle('updates');
  await page.locator('main article h2 a').first().click();
  await expect('an update opens', page.getByRole('heading', { name: 'What to change' }));
  await scrollThrough();
  await settle('one update');
  for (const path of ['/plans', '/contact', '/get-the-app']) {
    await page.goto(SITE + path);
    await settle(path);
  }
  await page.close();
}

(async () => {
  const browser = await chromium.launch();
  for (const size of SIZES) await walk(browser, size).catch((e) => failures.push(`${size[0]}: stopped: ${e.message.split('\n')[0]}`));
  await browser.close();
  if (failures.length) console.error(failures.join('\n'));
  else console.log(`The website walk passed at ${SIZES.map(([w]) => w).join(', ')}.`);
  process.exit(failures.length ? 1 : 0);
})();
