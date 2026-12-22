import { describe, expect, it } from 'vitest';
import { READER_TABLE, readerColumnIsPhone, readerLayoutFor, READER_PILL, readerMoveRests, readerMoveStep, readerPillBottom, sideHeldWidth, topShift } from './readerLayout';

describe('reader frame', () => {
  it('phone: the whole width, with a lane for margin marks; no side panels', () => {
    expect(readerLayoutFor(390)).toMatchObject({ layoutClass: 'phone', gutter: 20, markLane: 14, contentWidth: 336, sectionsWidth: 0, panelWidth: 0 });
  });
  it('tablet landscape: sections beside a centred 600 column; an open panel takes the list\'s room and the note keeps its width (rule 3)', () => {
    expect(readerLayoutFor(1194)).toMatchObject({ layoutClass: 'tablet', sectionsWidth: 220, panelWidth: 330, contentWidth: 600 });
    // Closed: the column is centred in the room right of the sections, equal margins either side (board: note at 407).
    const closed = readerLayoutFor(1194);
    expect(closed.columnLeft).toBe(407);
    expect(closed.columnLeft - 220).toBe(1194 - closed.columnLeft - closed.contentWidth);
    // Open: the list gives way (no rail), Contents opens it as a drawer, and the note is centred in what is left (132).
    expect(readerLayoutFor(1194, true)).toMatchObject({ sectionsWidth: 0, panelWidth: 330, contentWidth: 600, columnLeft: 132, contentsDrawer: true });
  });
  it('the note never changes width when a panel opens, at any width that has a panel (rule 3)', () => {
    for (let w = 1000; w <= 1920; w += 7) {
      const closed = readerLayoutFor(w, false, 700);
      expect(readerLayoutFor(w, true, 700).contentWidth).toBe(closed.contentWidth);
      expect(readerLayoutFor(w, 'rx', 700).contentWidth).toBe(closed.contentWidth);
    }
  });
  it('one line for the list and every panel: under 1000 wide a tablet has nothing beside the note (design pass on PR 145)', () => {
    expect(readerLayoutFor(1024)).toMatchObject({ sectionsWidth: 220, contentWidth: 600 });
    // From 1000 an explanation's panel is always the drawn 330: the note is centred in what is left (47 at 1024).
    expect(readerLayoutFor(1024, true)).toMatchObject({ sectionsWidth: 0, panelWidth: 330, contentWidth: 600, columnLeft: 47 });
    expect(readerLayoutFor(1000, true)).toMatchObject({ sectionsWidth: 0, panelWidth: 330, contentWidth: 600, columnLeft: 35, rx: 'panel' });
    for (let w = 1000; w < 1200; w += 9) expect(readerLayoutFor(w, true, 700).panelWidth).toBe(330);
    // Narrower: explanations and Ask Rx open as the sheet, and the note is as it was. No width has one as a panel and the other as a sheet.
    for (const w of [999, 980, 964, 960]) {
      expect(readerLayoutFor(w, true, 600)).toMatchObject({ sectionsWidth: 0, panelWidth: 0, contentWidth: 600, rx: 'sheet', listBeside: false });
      expect(readerLayoutFor(w, true, 600).columnLeft).toBe(readerLayoutFor(w, false, 600).columnLeft);
    }
    expect(readerLayoutFor(744)).toMatchObject({ sectionsWidth: 0, panelWidth: 0, contentWidth: 600 });
    // The web has its panels at every width of its class, each as drawn.
    expect(readerLayoutFor(1200, true, 800)).toMatchObject({ layoutClass: 'desktop', panelWidth: 380, contentWidth: 680, rx: 'panel' });
  });
  it('Ask Rx opens as the sheet on a phone, a panel on a tablet on its side and the web, a docked card held upright', () => {
    expect(readerLayoutFor(390, false, 844)).toMatchObject({ rx: 'sheet', rxWidth: 0 });
    expect(readerLayoutFor(834, false, 1194)).toMatchObject({ rx: 'dock', rxWidth: 640 });
    expect(readerLayoutFor(620, false, 900)).toMatchObject({ rx: 'dock', rxWidth: 620 - 64 });
    // On its side: the panel from 1000 wide; narrower, the sheet.
    expect(readerLayoutFor(960, false, 600)).toMatchObject({ rx: 'sheet' });
    expect(readerLayoutFor(960, 'rx', 600)).toMatchObject({ panelWidth: 0, contentWidth: 600 });
    // Open on a tablet: the list gives way and the note keeps its 600 (board: note at 77 at 1194 wide).
    expect(readerLayoutFor(1194, 'rx', 834)).toMatchObject({ rx: 'panel', panelWidth: 440, sectionsWidth: 0, contentWidth: 600, columnLeft: 77, contentsDrawer: true });
    // Under 1104 wide the panel gives way, never the note: it is what is left beside the full column.
    expect(readerLayoutFor(1104, 'rx', 768)).toMatchObject({ panelWidth: 440, contentWidth: 600, columnLeft: 32 });
    expect(readerLayoutFor(1080, 'rx', 768)).toMatchObject({ panelWidth: 416, contentWidth: 600, columnLeft: 32 });
    expect(readerLayoutFor(1024, 'rx', 768)).toMatchObject({ panelWidth: 360, sectionsWidth: 0, contentWidth: 600, columnLeft: 32, contentsDrawer: true });
    expect(readerLayoutFor(1000, 'rx', 700)).toMatchObject({ panelWidth: 336, contentWidth: 600 });
  });
  it('web with Ask Rx open: the note keeps its 680; the list stays only where all three fit (from 1480 wide)', () => {
    expect(readerLayoutFor(1440, 'rx', 900)).toMatchObject({ rx: 'panel', panelWidth: 440, sectionsWidth: 0, contentWidth: 680, columnLeft: 160, contentsDrawer: true });
    expect(readerLayoutFor(1479, 'rx', 900)).toMatchObject({ sectionsWidth: 0, contentWidth: 680 });
    expect(readerLayoutFor(1480, 'rx', 900)).toMatchObject({ sectionsWidth: 280, contentWidth: 680, columnLeft: 320, contentsDrawer: false });
    expect(readerLayoutFor(1200, 'rx', 800)).toMatchObject({ sectionsWidth: 0, panelWidth: 440, contentWidth: 680, columnLeft: 40, contentsDrawer: true });
    // An explanation's panel: all three fit from 1420 wide.
    expect(readerLayoutFor(1420, true, 800)).toMatchObject({ sectionsWidth: 280, panelWidth: 380, contentWidth: 680 });
    expect(readerLayoutFor(1280, true, 800)).toMatchObject({ sectionsWidth: 0, panelWidth: 380, contentWidth: 680, columnLeft: 40 + (1280 - 380 - 80 - 680) / 2 });
  });
  it('web: a 680 column centred right of the sections; an open panel keeps the sections and moves the column left', () => {
    expect(readerLayoutFor(1440)).toMatchObject({ layoutClass: 'desktop', sectionsWidth: 280, panelWidth: 380, contentWidth: 680, columnLeft: 280 + 40 + (1440 - 280 - 80 - 680) / 2 });
    expect(readerLayoutFor(1440, true)).toMatchObject({ sectionsWidth: 280, contentWidth: 680, columnLeft: 280 + 40 + 10 });
  });
  it('a table may run past the measure into the room between the panels, at most 760 on tablet and 900 on web (A15)', () => {
    expect(readerLayoutFor(390).wideWidth).toBe(336);
    expect(readerLayoutFor(834).wideWidth).toBe(760);
    expect(readerLayoutFor(1194).wideWidth).toBe(760);
    expect(readerLayoutFor(1194, true).wideWidth).toBe(760);
    expect(readerLayoutFor(1440).wideWidth).toBe(900);
    expect(readerLayoutFor(1440, true).wideWidth).toBe(700);
    expect(readerLayoutFor(1920).wideWidth).toBe(900);
  });
  it('held upright, a tablet keeps the full column: no section list or panel; Contents is a drawer (ADR-0013)', () => {
    expect(readerLayoutFor(1056, false, 1690)).toMatchObject({ sectionsWidth: 0, panelWidth: 0, contentWidth: 600, contentsDrawer: true });
    expect(readerLayoutFor(1024, true, 1366)).toMatchObject({ sectionsWidth: 0, panelWidth: 0, contentWidth: 600, columnLeft: 212, contentsDrawer: true });
    expect(readerLayoutFor(834, false, 1194)).toMatchObject({ contentWidth: 600, columnLeft: 117, contentsDrawer: true });
    expect(readerLayoutFor(1194, false, 834)).toMatchObject({ sectionsWidth: 220, panelWidth: 330, contentsDrawer: false });
    expect(readerLayoutFor(1690, false, 1056)).toMatchObject({ sectionsWidth: 280, panelWidth: 380, contentWidth: 680, contentsDrawer: false });
    expect(readerLayoutFor(390, false, 844).contentsDrawer).toBe(false);
  });
  it('the bar’s one Contents button: it shows and hides the list where the list can stand beside the note, and opens a drawer elsewhere (rule 4)', () => {
    // A tablet on its side and the web, no panel open: the button shows the list and puts it away.
    expect(readerLayoutFor(1194, false, 834)).toMatchObject({ contents: 'toggle', contentsDrawer: false, sectionsWidth: 220, listBeside: true });
    expect(readerLayoutFor(1440, false, 900)).toMatchObject({ contents: 'toggle', sectionsWidth: 280 });
    // Put away: no list, and the note is centred in the window (board: 297, 600, 297 at 1194; 380, 680, 380 at 1440).
    expect(readerLayoutFor(1194, false, 834, true, true)).toMatchObject({ contents: 'toggle', sectionsWidth: 0, listBeside: false, contentWidth: 600, columnLeft: 297 });
    expect(readerLayoutFor(1440, false, 900, true, true)).toMatchObject({ contents: 'toggle', sectionsWidth: 0, contentWidth: 680, columnLeft: 380 });
    // While a panel has the list's room the button opens the list as a drawer, whether or not the list was put away.
    expect(readerLayoutFor(1194, 'rx', 834)).toMatchObject({ contents: 'drawer', contentsDrawer: true, sectionsWidth: 0 });
    expect(readerLayoutFor(1194, true, 834, true, true)).toMatchObject({ contents: 'drawer', sectionsWidth: 0, columnLeft: 132 });
    // The web with all three beside each other: still the list's own button; put away, the note is centred beside the panel.
    expect(readerLayoutFor(1440, true, 900)).toMatchObject({ contents: 'toggle', sectionsWidth: 280, columnLeft: 330 });
    expect(readerLayoutFor(1440, true, 900, true, true)).toMatchObject({ contents: 'toggle', sectionsWidth: 0, contentWidth: 680, columnLeft: 40 + (1440 - 380 - 80 - 680) / 2 });
    // Held upright, or too narrow for the list: the drawer. Phones: no button.
    expect(readerLayoutFor(834, false, 1194)).toMatchObject({ contents: 'drawer' });
    expect(readerLayoutFor(980, false, 700)).toMatchObject({ contents: 'drawer', sectionsWidth: 0 });
    expect(readerLayoutFor(390, false, 844)).toMatchObject({ contents: 'sheet', contentsDrawer: false });
    expect(readerLayoutFor(932, false, 430, false)).toMatchObject({ contents: 'sheet' });
  });
  it('the note keeps its width whether the list is showing or put away', () => {
    for (let w = 1000; w <= 1920; w += 7) {
      const shown = readerLayoutFor(w, false, 700);
      expect(readerLayoutFor(w, false, 700, true, true).contentWidth).toBe(shown.contentWidth);
      expect(readerLayoutFor(w, 'rx', 700, true, true).contentWidth).toBe(shown.contentWidth);
    }
  });
  it('the bar’s title clears the Contents button wherever there is one', () => {
    for (const w of [1000, 1024, 1100, 1194, 1280, 1440]) {
      const l = readerLayoutFor(w, false, 700);
      expect(l.barLeft + l.barWidth).toBeLessThanOrEqual(w - 16 - (44 + 4) * 3);
    }
  });
  it('a phone on its side gets no Contents drawer: there is no room for one under 600 tall (review M4)', () => {
    expect(readerLayoutFor(852, false, 393, false).contentsDrawer).toBe(false);
    expect(readerLayoutFor(932, false, 430, false).contentsDrawer).toBe(false);
    // A short browser window is not a phone on its side: it keeps its Contents (review r2 N1).
    expect(readerLayoutFor(852, false, 393, true).contentsDrawer).toBe(true);
  });
  it('the top bar keeps to the column, and ends before the buttons at the window edge (review H2)', () => {
    // Upright tablets: back on the left, Listen, Contents and Aa on the right, each 44 with a 4 gap, 16 from the edge.
    for (const [w, h] of [[744, 1133], [768, 1024], [820, 1180], [834, 1194]] as const) {
      const l = readerLayoutFor(w, false, h);
      expect(l.barLeft).toBeGreaterThanOrEqual(16 + 44 + 4);
      expect(l.barLeft + l.barWidth).toBeLessThanOrEqual(w - 16 - (44 + 4) * 3);
      expect(l.barWidth).toBeGreaterThan(300);
    }
    // Room to spare: the bar is the column itself.
    expect(readerLayoutFor(1056, false, 1690)).toMatchObject({ barLeft: 228, barWidth: 600 });
    expect(readerLayoutFor(1440)).toMatchObject({ barLeft: 520, barWidth: 680 });
    // Phones: unchanged, the column inside the mark lane.
    expect(readerLayoutFor(390)).toMatchObject({ barLeft: 34, barWidth: 336 });
  });
  it('says where the column starts, for the top bar to line up with it (A21)', () => {
    expect(readerLayoutFor(834).columnLeft).toBe(117);
    expect(readerLayoutFor(1194).columnLeft).toBe(220 + 32 + 155);
    expect(readerLayoutFor(1440).columnLeft).toBe(520);
  });
});

describe('the reader’s pill over the foot of the note (board ReaderMeetings; D-63)', () => {
  it('rests 30 px above the screen’s bottom edge when nothing is docked under the note', () => {
    expect(readerPillBottom(false, 0)).toBe(30);
  });

  it('keeps 12 px above the safe area on a phone with a home indicator', () => {
    expect(readerPillBottom(false, 16)).toBe(14);
    expect(readerPillBottom(false, 34)).toBe(12);
  });

  it('stands 12 px above what is docked under the note (Rx’s strip, a docked card), whatever the safe area', () => {
    expect(readerPillBottom(true, 0)).toBe(12);
    expect(readerPillBottom(true, 34)).toBe(12);
  });

  it('in the apps a tablet reads at one measure however it is held, so her lines (and her ink) stay put (R1-167 device check)', () => {
    // Galaxy Tab S9 Ultra: about 1,056 × 1,690 upright. On the web a 1,690 window is a desktop and keeps 680.
    const upright = readerLayoutFor(1056, false, 1690, false).contentWidth;
    expect(upright).toBe(600);
    for (const panel of [false, true, 'rx'] as const) expect(readerLayoutFor(1690, panel, 1056, false).contentWidth).toBe(upright);
    expect(readerLayoutFor(1690, false, 1056, true).contentWidth).toBe(680);
  });
  it('in the apps an upright window 1,200 wide or more keeps the tablet’s measure too (review M1: a smaller Screen zoom, DeX)', () => {
    expect(readerLayoutFor(1232, false, 1970, false).contentWidth).toBe(600);
    expect(readerLayoutFor(1970, false, 1232, false).contentWidth).toBe(600);
    for (const panel of [false, true, 'rx'] as const) expect(readerLayoutFor(1970, panel, 1232, false).contentWidth).toBe(600);
    // The web is unchanged: 680 from 1,200 wide, upright or not.
    expect(readerLayoutFor(1232, false, 1970, true).contentWidth).toBe(680);
    expect(readerLayoutFor(1970, false, 1232, true).contentWidth).toBe(680);
  });
  it('in the apps a wide table runs to one width however the tablet is held, so ink on it stays put (review M2)', () => {
    for (const [w, h] of [[1056, 1690], [1690, 1056], [1232, 1970], [1970, 1232]] as const) {
      expect(readerLayoutFor(w, false, h, false).wideWidth).toBe(READER_TABLE.maxWidth.tablet);
    }
    for (const panel of [true, 'rx'] as const) expect(readerLayoutFor(1690, panel, 1056, false).wideWidth).toBe(READER_TABLE.maxWidth.tablet);
    // The web keeps the desktop's 900 from 1,200 wide.
    expect(readerLayoutFor(1690, false, 1056, true).wideWidth).toBe(READER_TABLE.maxWidth.desktop);
    expect(readerLayoutFor(1232, false, 1970, true).wideWidth).toBe(READER_TABLE.maxWidth.desktop);
  });
  it('keeps room under the note’s last line for the pill at rest and a gap over it', () => {
    expect(READER_PILL.noteEnd).toBe(READER_PILL.rest + 52 + READER_PILL.overSlot);
  });
});

describe('a moving length of the frame (R1-176): it moves only with a panel or the list, and rests as a number', () => {
  const at = (to: number, panel = 'false|false') => ({ to, panel });
  it('moves when a panel opens or closes, or the list is shown or put away, and its length changes', () => {
    expect(readerMoveStep(at(0), at(440, 'rx|false'), false, false)).toBe('move');
    expect(readerMoveStep(at(280, 'false|false'), at(0, 'false|true'), false, false)).toBe('move');
  });
  it('stands at its value at once for a cut (the window turned, less motion) or a change with no panel moving', () => {
    expect(readerMoveStep(at(0), at(280, 'rx|false'), true, false)).toBe('set');
    expect(readerMoveStep(at(220), at(280), false, false)).toBe('set');
  });
  it('lets a running movement arrive, and rests once nothing runs', () => {
    expect(readerMoveStep(at(440, 'rx|false'), at(440, 'rx|false'), false, true)).toBe('arrive');
    expect(readerMoveStep(at(440, 'rx|false'), at(440, 'rx|false'), false, false)).toBe('set');
    expect(readerMoveStep(at(440, 'rx|false'), at(440, 'rx|false'), true, true)).toBe('set');
  });
  it('is the plain number at rest and the animated value only while it moves (review L3: the fix itself)', () => {
    expect(readerMoveRests('set', false)).toBe(true);
    expect(readerMoveRests('set', true)).toBe(false);
    expect(readerMoveRests('move', false)).toBe(false);
    expect(readerMoveRests('arrive', true)).toBe(false);
  });
});

describe('the docked top (the pen’s bar) and the note (R1-167 L7, R1-176 review H1)', () => {
  it('does nothing at its first layout, or when its height has not changed', () => {
    expect(topShift(null, 74, 300, Infinity, 0)).toEqual({ y: null, shifted: 0 });
    expect(topShift(74, 74, 300, Infinity, 74)).toEqual({ y: null, shifted: 74 });
  });
  it('opened by a pen with room above it: scrolled by the bar’s height, so the words under her pen stay still; back as it goes', () => {
    expect(topShift(0, 74, 300, 400, 0)).toEqual({ y: 374, shifted: 74 });
    expect(topShift(74, 0, 374, 0, 74)).toEqual({ y: 300, shifted: 0 });
  });
  it('opened by a pen near the view’s top: only what was above her pen goes under; the rest pushes the note down', () => {
    expect(topShift(0, 74, 300, 30, 0)).toEqual({ y: 330, shifted: 30 });
    expect(topShift(74, 0, 330, 0, 30)).toEqual({ y: 300, shifted: 0 });
  });
  it('opened from a button: the note is pushed down and never scrolled, so nothing at its top goes under (the Tab S9 screenshot)', () => {
    expect(topShift(0, 74, 300, 0, 0)).toEqual({ y: null, shifted: 0 });
    expect(topShift(74, 0, 300, 0, 0)).toEqual({ y: null, shifted: 0 });
  });
  it('grows within what is left of its room, and never scrolls above the top of the note', () => {
    expect(topShift(74, 90, 374, 80, 74)).toEqual({ y: 380, shifted: 80 });
    expect(topShift(74, 0, 20, 0, 74)).toEqual({ y: 0, shifted: 0 });
  });
});

describe('the margins beside the column (pen margin boards, D-86)', () => {
  it('a Tab S9 Ultra on its side, the list put away: the room either side of the 600 column', () => {
    const l = readerLayoutFor(1690, false, 1058, false, true);
    expect(l.marginLeft + l.contentWidth + l.marginRight).toBe(1690);
    expect(l.marginLeft).toBe(545);
    expect(l.marginRight).toBe(545);
  });
  it('with the section list beside the note, the left margin starts at the list', () => {
    const l = readerLayoutFor(1690, false, 1058, false);
    expect(l.marginLeft).toBe(l.columnLeft - l.sectionsWidth);
    expect(l.sectionsWidth).toBeGreaterThan(0);
    expect(l.sectionsWidth + l.marginLeft + l.contentWidth + l.marginRight).toBe(1690);
  });
  it('an open panel takes its room from the right margin', () => {
    const l = readerLayoutFor(1690, true, 1058, false);
    expect(l.sectionsWidth + l.marginLeft + l.contentWidth + l.marginRight + l.panelWidth).toBe(1690);
  });
  it('held upright, the column is centred and the margins are what is left', () => {
    const l = readerLayoutFor(1058, false, 1690, false);
    expect(l.marginLeft).toBe(l.marginRight);
    expect(l.marginLeft * 2 + l.contentWidth).toBe(1058);
  });
  it('a phone has its gutters and the mark lane, no more', () => {
    expect(readerLayoutFor(390)).toMatchObject({ marginLeft: 34, marginRight: 20 });
  });
});

describe('the layout class a reader column was drawn in, from its width alone (R1-178 M1)', () => {
  it('is a phone’s only where the window it implies is under the tablet breakpoint', () => {
    expect(readerColumnIsPhone(readerLayoutFor(390).contentWidth)).toBe(true);
    expect(readerColumnIsPhone(readerLayoutFor(599).contentWidth)).toBe(true);
    // A phone on its side (844 × 390) and a tablet upright draw the tablet's column, 600.
    expect(readerLayoutFor(844, false, 390, false)).toMatchObject({ layoutClass: 'tablet', contents: 'sheet', contentWidth: 600 });
    expect(readerColumnIsPhone(readerLayoutFor(844, false, 390, false).contentWidth)).toBe(false);
    expect(readerColumnIsPhone(readerLayoutFor(800, false, 1280, false).contentWidth)).toBe(false);
    // A small phone on its side, 640 wide: 576, the tablet's class.
    expect(readerColumnIsPhone(readerLayoutFor(640, false, 360, false).contentWidth)).toBe(false);
  });
});

describe('a side slot’s held view is laid out at a number, the width it was given (R1-176 follow-up, Tab S9 1691 in 280)', () => {
  it('at rest is the slot’s own width, whatever the window: the list 280, My marks 440', () => {
    expect(sideHeldWidth(280, { from: 280, to: 280 }, false)).toBe(280);
    expect(sideHeldWidth(280, { from: 0, to: 280 }, false)).toBe(280);
    expect(sideHeldWidth(440, { from: 0, to: 440 }, false)).toBe(440);
    expect(sideHeldWidth(readerLayoutFor(1691, false, 1056).sectionsWidth, { from: 0, to: 280 }, false)).toBe(readerLayoutFor(1691, false, 1056).sectionsWidth);
  });
  it('keeps its open width while the slot opens or closes, so nothing in it is laid out again', () => {
    expect(sideHeldWidth(280, { from: 0, to: 280 }, true)).toBe(280);
    expect(sideHeldWidth(280, { from: 280, to: 0 }, true)).toBe(280);
  });
  it('fills the wider slot while one panel takes another’s place, then rests at its own', () => {
    expect(sideHeldWidth(280, { from: 440, to: 280 }, true)).toBe(440);
    expect(sideHeldWidth(440, { from: 280, to: 440 }, true)).toBe(440);
    expect(sideHeldWidth(280, { from: 440, to: 280 }, false)).toBe(280);
  });
});
