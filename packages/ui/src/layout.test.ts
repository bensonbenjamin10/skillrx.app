import { describe, expect, it } from 'vitest';
import { cardedFor, chipsPerRowFor, layoutClassFor, layoutFor, recallLayoutFor, sheetLayoutFor } from './layout';

describe('layout seam', () => {
  it('classes phones, tablets and desktops by window width', () => {
    expect(layoutClassFor(390)).toBe('phone');
    expect(layoutClassFor(744)).toBe('tablet'); // iPad mini portrait
    expect(layoutClassFor(1194)).toBe('tablet'); // iPad Pro 11 landscape
    expect(layoutClassFor(1440)).toBe('desktop');
  });
  it('gives the phone the full width between gutters', () => {
    expect(layoutFor(390, 'reader')).toEqual({ layoutClass: 'phone', gutter: 20, contentWidth: 350, asideWidth: 0 });
  });
  it('keeps a comfortable reading measure on tablet and web', () => {
    expect(layoutFor(1194, 'reader').contentWidth).toBe(672);
    expect(layoutFor(1440, 'reader').contentWidth).toBe(672);
  });
  it('never exceeds the window in a narrow split view', () => {
    expect(layoutFor(620, 'feed').contentWidth).toBe(620 - 64);
  });
  it('gives a side panel only on desktop, and takes it out of the column', () => {
    expect(layoutFor(1194, 'form', true).asideWidth).toBe(0);
    expect(layoutFor(1440, 'form', true)).toMatchObject({ asideWidth: 480, contentWidth: 560 });
    expect(layoutFor(1200, 'feed', true).contentWidth).toBe(1200 - 480 - 80);
  });
  it('gives the onboarding conversation a wider column on web only', () => {
    // One column for sign-in and setup on the web: no jump between steps (A3-05).
    expect(layoutFor(1440, 'chat', true).contentWidth).toBe(layoutFor(1440, 'form', true).contentWidth);
    expect(layoutFor(1194, 'chat', true).contentWidth).toBe(520);
  });
});

describe('app frame (Today)', () => {
  it('phone: a tab bar under the screen and one column between 16-pt gutters (board "Today")', async () => {
    const { appLayoutFor } = await import('./layout');
    expect(appLayoutFor(390)).toMatchObject({ nav: 'bar', gutter: 16, top: 12, contentWidth: 358, columns: 1, navPinned: true });
  });
  it('Today pairs its week and path upright on a tablet, and nowhere else (ADR-0033)', async () => {
    const { appLayoutFor } = await import('./layout');
    expect([[744, 1133], [834, 1194], [1024, 1366]].map(([w, h]) => appLayoutFor(w!, h!, false).todayPair)).toEqual([true, true, true]);
    expect([[375, 812], [600, 960], [1194, 834], [390, 0]].map(([w, h]) => appLayoutFor(w!, h!, false).todayPair)).toEqual([false, false, false, false]);
  });
  it('tablet: the floating island in both orientations; two columns only wider than tall (ADR-0013, TodayIsland*)', async () => {
    const { appLayoutFor } = await import('./layout');
    expect(appLayoutFor(1194, 834, false)).toMatchObject({ nav: 'island', top: 40, contentWidth: 1114, columns: 2, navPinned: true });
    expect(appLayoutFor(1024, 768, false)).toMatchObject({ nav: 'island', columns: 2 });
    expect(appLayoutFor(834, 1194, false)).toMatchObject({ nav: 'island', contentWidth: 754, columns: 1, todayPair: true });
    expect(appLayoutFor(744, 1133, false)).toMatchObject({ nav: 'island', contentWidth: 664, columns: 1 });
    expect(appLayoutFor(1024, 1366, false)).toMatchObject({ nav: 'island', contentWidth: 760, columns: 1 });
  });
  it('a large tablet on its side is still a tablet: its own gutters and width, not the web shell (Galaxy Tab S9 Ultra)', async () => {
    const { appLayoutFor } = await import('./layout');
    expect(appLayoutFor(1690, 1056, false)).toMatchObject({ nav: 'island', gutter: 40, top: 40, contentWidth: 1160, columns: 2 });
    expect(appLayoutFor(1056, 1690, false)).toMatchObject({ nav: 'island', contentWidth: 760, columns: 1 });
  });
  it('a window under 600 either way is a phone: the bar, one column (a phone on its side, split view)', async () => {
    const { appLayoutFor } = await import('./layout');
    expect(appLayoutFor(375, 812, false)).toMatchObject({ nav: 'bar', layoutClass: 'phone', columns: 1 });
    expect(appLayoutFor(852, 393, false)).toMatchObject({ nav: 'bar', layoutClass: 'phone', columns: 1 });
    expect(appLayoutFor(678, 1024, false)).toMatchObject({ nav: 'island', columns: 1 });
  });
  it('web: the island from 600 wide, and from 1200 one shell 1200 wide, 48 from the edges at least, its head 28 from the top (boards *WebIsland*)', async () => {
    const { appLayoutFor } = await import('./layout');
    expect(appLayoutFor(1440, 900)).toMatchObject({ nav: 'island', gutter: 48, top: 28, contentWidth: 1200, columns: 2, navPinned: true });
    expect(appLayoutFor(1280, 688)).toMatchObject({ nav: 'island', contentWidth: 1184, columns: 2 });
    expect(appLayoutFor(1920, 1080).contentWidth).toBe(1200);
    expect(appLayoutFor(1000, 800)).toMatchObject({ nav: 'island', gutter: 40, top: 40, columns: 2 });
    expect(appLayoutFor(599, 800)).toMatchObject({ nav: 'bar', layoutClass: 'phone' });
    expect(appLayoutFor(600, 800)).toMatchObject({ nav: 'island', layoutClass: 'tablet' });
    // The first window that holds the whole shell: 1200 and 48 each side.
    expect(appLayoutFor(1295, 800).contentWidth).toBe(1199);
    expect(appLayoutFor(1296, 800).contentWidth).toBe(1200);
    // A browser window held upright is one column, as on a tablet, inside the shell's gutters and top.
    expect(appLayoutFor(1200, 1300)).toMatchObject({ nav: 'island', gutter: 48, top: 28, contentWidth: 760, columns: 1 });
  });
  it('web: at 1200 wide the shell takes over, and the page steps in by 8 each side and up by 12 (the shell\u2019s wider gutter and lower top)', async () => {
    const { appLayoutFor } = await import('./layout');
    expect(appLayoutFor(1199, 800)).toMatchObject({ layoutClass: 'tablet', gutter: 40, top: 40, contentWidth: 1119 });
    expect(appLayoutFor(1200, 800)).toMatchObject({ layoutClass: 'desktop', gutter: 48, top: 28, contentWidth: 1104 });
  });
  it('web: under 520 tall the island is not pinned, it ends the page; apps always pin theirs', async () => {
    const { appLayoutFor } = await import('./layout');
    expect(appLayoutFor(1280, 519).navPinned).toBe(false);
    expect(appLayoutFor(1280, 520).navPinned).toBe(true);
    expect(appLayoutFor(900, 480).navPinned).toBe(false);
    expect(appLayoutFor(500, 400).navPinned).toBe(true);
    // A height not yet known (0) is never a short window.
    expect(appLayoutFor(1280, 0).navPinned).toBe(true);
    expect(appLayoutFor(1280).navPinned).toBe(true);
    expect(appLayoutFor(1194, 834, false).navPinned).toBe(true);
  });
  it('a browser window is judged by its width alone: a short laptop window is still a desktop (review H3)', async () => {
    const { appLayoutFor } = await import('./layout');
    expect(appLayoutFor(1280, 590, true)).toMatchObject({ nav: 'island', layoutClass: 'desktop', columns: 2 });
    expect(appLayoutFor(1000, 560, true)).toMatchObject({ nav: 'island', layoutClass: 'tablet' });
    expect(appLayoutFor(1280, 590, false)).toMatchObject({ nav: 'bar', layoutClass: 'phone' });
  });
});

describe('cards over the screen (the one Sheet, A3-02)', () => {
  it('phone: a bottom sheet the width of the window (board "Limit")', () => {
    expect(sheetLayoutFor(390)).toEqual({ layoutClass: 'phone', kind: 'sheet', width: 390, centred: false, gutter: 20 });
    expect(sheetLayoutFor(320).width).toBe(320);
  });
  it('tablet portrait, tablet landscape and web: a centred card at most 640 wide', () => {
    expect(sheetLayoutFor(834)).toEqual({ layoutClass: 'tablet', kind: 'dialog', width: 640, centred: true, gutter: 32 });
    expect(sheetLayoutFor(1194)).toMatchObject({ kind: 'dialog', width: 640, centred: true });
    expect(sheetLayoutFor(1440)).toEqual({ layoutClass: 'desktop', kind: 'dialog', width: 640, centred: true, gutter: 32 });
    expect(sheetLayoutFor(640).width).toBe(576);
  });
});

describe('recall frame', () => {
  it('phone: the card the full width between gutters, rating buttons pinned under the screen (board "Recall")', () => {
    expect(recallLayoutFor(390)).toEqual({ layoutClass: 'phone', gutter: 20, contentWidth: 350, asideWidth: 0, noteWidth: 0, sourceWidth: 0, sourceGap: 0, screenKind: 'recall', pinnedActions: true, bar: { height: 48, inset: 8 }, menu: { top: 52, right: 8, width: 260 } });
  });
  it('wide tablet: the card column beside the source block, 640 + 24 + 420 (board "Recall, tablet")', () => {
    expect(recallLayoutFor(1194)).toEqual({ layoutClass: 'tablet', gutter: 32, contentWidth: 640, asideWidth: 0, noteWidth: 0, sourceWidth: 420, sourceGap: 24, screenKind: 'recallSplit', pinnedActions: false, bar: { height: 64, inset: 24 }, menu: { top: 68, right: 24, width: 260 } });
    // The ⋯ menu never runs off a very narrow window.
    expect(recallLayoutFor(240).menu.width).toBe(240 - 16);
    expect(layoutFor(1194, 'recallSplit').contentWidth).toBe(640 + 24 + 420);
    // Narrower, the card gives way first, down to 440; the source block keeps its width.
    expect(recallLayoutFor(950)).toMatchObject({ contentWidth: 950 - 64 - 24 - 420, sourceWidth: 420 });
  });
  it('narrow tablet: the same centred card as the web, buttons under it, the source inside the card', () => {
    expect(recallLayoutFor(834)).toMatchObject({ layoutClass: 'tablet', contentWidth: 680, sourceWidth: 0, screenKind: 'recall' });
    expect(recallLayoutFor(744).contentWidth).toBe(744 - 64);
  });
  it('web: one centred 1100 grid, the 620 card beside the 440 source block (A3-11)', () => {
    expect(recallLayoutFor(1440)).toMatchObject({ layoutClass: 'desktop', contentWidth: 620, sourceWidth: 440, sourceGap: 40, noteWidth: 0, screenKind: 'recallSplit' });
    expect(layoutFor(1440, 'recallSplit').contentWidth).toBe(1100);
    expect(recallLayoutFor(1200)).toMatchObject({ contentWidth: 620, sourceWidth: 440, screenKind: 'recallSplit' });
  });
});

describe('form top', () => {
  it('top-aligns forms: phones at the top, tablets close under it (portrait 72, landscape 16), web at min(15%, 120)', async () => {
    const { formTopFor } = await import('./layout');
    expect(formTopFor(390, 844)).toBe(0);
    expect(formTopFor(834, 1194)).toBe(72);
    expect(formTopFor(1194, 834)).toBe(16);
    expect(formTopFor(1440, 900)).toBe(120);
    expect(formTopFor(1280, 600)).toBe(90);
  });
});

describe('equal chips in a row', () => {
  it('keeps four equal chips in one row from a 360 phone up; two by two only below (a 320 phone)', () => {
    const phone = (w: number) => chipsPerRowFor(layoutFor(w, 'form').contentWidth, 4);
    expect(phone(320)).toBe(2);
    expect(phone(359)).toBe(2);
    expect(phone(360)).toBe(4);
    expect(phone(390)).toBe(4);
    expect(phone(430)).toBe(4);
    expect(chipsPerRowFor(layoutFor(834, 'form').contentWidth - 64, 4)).toBe(4); // a tablet's carded column
    expect(chipsPerRowFor(100, 2)).toBe(2);
  });
});

describe('a row of buttons (A3-08)', () => {
  it('stacks below 360 wide, never at a phone of 360 or more', async () => {
    const { buttonRowStacksAt } = await import('./layout');
    expect(buttonRowStacksAt(320)).toBe(true);
    expect(buttonRowStacksAt(359)).toBe(true);
    expect(buttonRowStacksAt(360)).toBe(false);
    expect(buttonRowStacksAt(390)).toBe(false);
  });
});

describe('carded', () => {
  it('a screen that asks for a card is on one from a tablet up, never on a phone, and not beside a web side panel', () => {
    expect(cardedFor(layoutFor(390, 'form'))).toBe(false);
    expect(cardedFor(layoutFor(834, 'form'))).toBe(true);
    expect(cardedFor(layoutFor(1440, 'form'))).toBe(true);
    expect(cardedFor(layoutFor(1440, 'form', true))).toBe(false);
  });
});
