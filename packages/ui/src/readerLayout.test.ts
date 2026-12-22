import { describe, expect, it } from 'vitest';
import { READER_MARGIN, readerColumnIsPhone, readerLayoutFor, READER_PILL, readerMoveRests, readerMoveStep, readerPillBottom, sideHeldWidth, topShift } from './readerLayout';

describe('reader frame', () => {
  it('phone: the whole width, less its gutters; no side panels', () => {
    expect(readerLayoutFor(390)).toMatchObject({ layoutClass: 'phone', gutter: 20, contentWidth: 350, columnLeft: 20, sectionsWidth: 0, panelWidth: 0 });
  });
  it('one measure of 672 on tablets and the web, however the window is held and whatever stands beside it (ADR-0035 §5)', () => {
    for (let w = 760; w <= 2000; w += 7) {
      for (const h of [650, 2400]) {
        for (const web of [true, false]) {
          for (const panel of [false, true]) for (const hidden of [false, true]) expect(readerLayoutFor(w, panel, h, web, hidden).contentWidth).toBe(672);
        }
      }
    }
    // Narrower, what the gutters leave.
    expect(readerLayoutFor(700, false, 1000).contentWidth).toBe(700 - 64);
  });
  it('a tablet on its side: the words from 72, a margin beside them, the list in a drawer (board ReaderSide)', () => {
    expect(readerLayoutFor(1194, false, 834)).toMatchObject({ layoutClass: 'tablet', sectionsWidth: 0, listBeside: false, columnLeft: 72, marginLeft: 72, asideWidth: 366, marginRight: 450, contents: 'drawer', tablePast: 20 });
  });
  it('the list stands beside the note only where the margin fits too (boards ReaderUltraSide, ReaderWeb)', () => {
    expect(readerLayoutFor(1440, false, 900)).toMatchObject({ sectionsWidth: 280, listBeside: true, columnLeft: 328, asideWidth: 356, contents: 'toggle' });
    expect(readerLayoutFor(1690, false, 1057, false)).toMatchObject({ sectionsWidth: 280, asideWidth: READER_MARGIN.max, contents: 'toggle' });
    // 280 for the list, 48, the words, 52, the least margin and 32 at the edge.
    expect(readerLayoutFor(1307, false, 900)).toMatchObject({ sectionsWidth: 0, contents: 'drawer' });
    expect(readerLayoutFor(1308, false, 900)).toMatchObject({ sectionsWidth: 280, asideWidth: READER_MARGIN.min, contents: 'toggle' });
    // Put away: the note takes its room, and the button brings it back.
    expect(readerLayoutFor(1440, false, 900, true, true)).toMatchObject({ sectionsWidth: 0, listBeside: false, contents: 'toggle', asideWidth: READER_MARGIN.max });
  });
  it('the margin is at most 440, and what is left over goes to both sides', () => {
    const l = readerLayoutFor(1920, false, 1080, true, true);
    expect(l.asideWidth).toBe(440);
    const right = 1920 - (l.columnLeft + 672 + READER_MARGIN.gap + 440);
    expect(l.columnLeft - READER_MARGIN.lead.edge).toBe(right - READER_MARGIN.edge);
  });
  it('with no room for a margin the column is centred (board ReaderUpright)', () => {
    expect(readerLayoutFor(834, false, 1194)).toMatchObject({ columnLeft: 81, marginLeft: 81, marginRight: 81, asideWidth: 0 });
    expect(readerLayoutFor(1024, false, 768)).toMatchObject({ columnLeft: 176, asideWidth: 0, contents: 'drawer' });
  });
  it('a Tab S9 Ultra held upright has a margin too (board ReaderUltraUpright)', () => {
    expect(readerLayoutFor(1057, false, 1690, false)).toMatchObject({ columnLeft: 72, asideWidth: 229, sectionsWidth: 0, contents: 'drawer', rx: 'dock' });
  });
  it('whatever stands in the margin is on the screen', () => {
    for (let w = 1000; w <= 2000; w += 7) {
      for (const h of [700, 2400]) {
        for (const panel of [false, true]) {
          const l = readerLayoutFor(w, panel, h);
          if (l.asideWidth) expect(READER_MARGIN.gap + l.asideWidth + READER_MARGIN.edge).toBeLessThanOrEqual(l.marginRight);
          expect(l.sectionsWidth + l.marginLeft + l.contentWidth + l.marginRight + (panel ? l.panelWidth : 0)).toBe(w);
        }
      }
    }
  });
  it('Ask Rx opens as the sheet on a phone, a panel where 336 fits beside the full column, a docked card held upright', () => {
    expect(readerLayoutFor(390, false, 844)).toMatchObject({ rx: 'sheet', rxWidth: 0 });
    expect(readerLayoutFor(834, false, 1194)).toMatchObject({ rx: 'dock', rxWidth: 640, panelWidth: 0 });
    expect(readerLayoutFor(620, false, 900)).toMatchObject({ rx: 'dock', rxWidth: 620 - 64 });
    expect(readerLayoutFor(1071, true, 768)).toMatchObject({ rx: 'sheet', panelWidth: 0 });
    expect(readerLayoutFor(1072, true, 768)).toMatchObject({ rx: 'panel', panelWidth: 336, columnLeft: 32 });
    expect(readerLayoutFor(1200, false, 800)).toMatchObject({ rx: 'panel', panelWidth: 440 });
  });
  it('an open panel takes the margin\'s room, then the list\'s; the note keeps its width (rule 3)', () => {
    expect(readerLayoutFor(1194, true, 834)).toMatchObject({ panelWidth: 440, sectionsWidth: 0, asideWidth: 0, contentWidth: 672, columnLeft: 41, contents: 'drawer' });
    expect(readerLayoutFor(1440, true, 900)).toMatchObject({ panelWidth: 440, sectionsWidth: 0, asideWidth: 0, columnLeft: 164, contents: 'drawer' });
    // The trust line is the list's still: the note under it does not change as a panel comes.
    expect(readerLayoutFor(1440, true, 900).listBeside).toBe(true);
    // Wider, the margin stays, and then the list too.
    expect(readerLayoutFor(1690, true, 1057)).toMatchObject({ sectionsWidth: 0, columnLeft: 72, asideWidth: 422 });
    expect(readerLayoutFor(1760, true, 1057)).toMatchObject({ sectionsWidth: 280, contents: 'toggle' });
  });
  it('a table runs to the screen\'s edges on a phone and upright with no margin, else 20 past the words', () => {
    expect(readerLayoutFor(390, false, 844).tablePast).toBe(20);
    expect(readerLayoutFor(834, false, 1194).tablePast).toBe(81);
    expect(readerLayoutFor(1057, false, 1690).tablePast).toBe(20);
    expect(readerLayoutFor(1194, false, 834).tablePast).toBe(20);
    expect(readerLayoutFor(1194, true, 834).tablePast).toBe(20);
  });
  it('the bar\'s title starts with the words, clears the back button and ends before the four buttons (review H2)', () => {
    for (const [w, h] of [[744, 1133], [768, 1024], [820, 1180], [834, 1194], [1024, 768], [1194, 834], [1440, 900]] as const) {
      const l = readerLayoutFor(w, false, h);
      expect(l.barLeft).toBe(Math.max(l.columnLeft, 64));
      expect(l.barLeft + l.barWidth).toBeLessThanOrEqual(w - 16 - (44 + 4) * 4);
      expect(l.barWidth).toBeGreaterThan(300);
    }
    expect(readerLayoutFor(390)).toMatchObject({ barLeft: 20, barWidth: 350 });
  });
  it('a phone on its side gets no Contents drawer: there is no room for one under 600 tall (review M4)', () => {
    expect(readerLayoutFor(852, false, 393, false).contentsDrawer).toBe(false);
    expect(readerLayoutFor(932, false, 430, false).contentsDrawer).toBe(false);
    // A short browser window is not a phone on its side: it keeps its Contents (review r2 N1).
    expect(readerLayoutFor(852, false, 393, true).contentsDrawer).toBe(true);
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

describe('the layout class a reader column was drawn in, from its width alone (R1-178 M1)', () => {
  it('is a phone’s only where the window it implies is under the tablet breakpoint', () => {
    expect(readerColumnIsPhone(readerLayoutFor(390).contentWidth)).toBe(true);
    expect(readerColumnIsPhone(readerLayoutFor(599).contentWidth)).toBe(true);
    // A phone on its side (844 × 390) and a tablet upright draw the tablet's column, 600.
    expect(readerLayoutFor(844, false, 390, false)).toMatchObject({ layoutClass: 'tablet', contents: 'sheet', contentWidth: 672 });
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
