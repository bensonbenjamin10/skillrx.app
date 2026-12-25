import { describe, expect, it } from 'vitest';
import { PEN_HIGHLIGHTER_OPACITY, color, openNotes, readerTheme, siteColor } from './index';

// WCAG relative luminance contrast, to keep text tokens AA on the surfaces they sit on.
const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x! + 0.05) / (y! + 0.05);
};
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
/** `fg` at `alpha` over `bg`, as a hex colour. */
const over = (fg: string, alpha: number, bg: string) =>
  `#${rgb(fg).map((c, i) => Math.round(alpha * c + (1 - alpha) * rgb(bg)[i]!).toString(16).padStart(2, '0')).join('')}`;
/** Hue in degrees and HSL saturation (0 to 1). */
const hueSat = (hex: string) => {
  const [r, g, b] = rgb(hex).map((c) => c / 255) as [number, number, number];
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const l = (max + min) / 2;
  const sat = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  const hue = d === 0 ? 0 : max === r ? 60 * (((g - b) / d) % 6) : max === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4);
  return { hue: (hue + 360) % 360, sat };
};

describe('tokens', () => {
  it('keeps words readable on the notes’ paper and on ink (ADR-0044)', () => {
    for (const bg of [...openNotes.night, ...openNotes.dawn, openNotes.tile, openNotes.tileDeep]) expect(contrast(color.ink, bg)).toBeGreaterThanOrEqual(7);
    expect(contrast(color.textSecondary, openNotes.tile)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(openNotes.late, openNotes.lateTint)).toBeGreaterThanOrEqual(4.5);
    for (const on of [color.sessionMark, color.sessionReason, openNotes.sun]) expect(contrast(on, color.ink)).toBeGreaterThanOrEqual(4.5);
  });
  it.each([
    ['muted on frame', color.muted, color.frame],
    ['muted on page', color.muted, color.page],
    ['teal text on tint', color.tealText, color.tealTint],
    ['amber text on tint', color.amberText, color.amberTint],
    ['india on tint', color.india, color.indiaTint],
    ['secondary on the meter', color.textSecondary, color.meterTint],
    ['secondary on a state chip', color.textSecondary, color.stateChip],
    ['muted on a state card', color.muted, color.surface],
    ['the quiet part of a label on teal ("in 3 days", "· 11 min")', color.onAccentSoft, color.teal],
    ['text on teal', color.onAccent, color.teal],
  ])('%s meets AA 4.5:1', (_n, fg, bg) => {
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('reader themes', () => {
  // Every text colour on every surface it is drawn on, small text included (page refs are 11px muted).
  it.each(Object.entries(readerTheme))('%s: text, marks and labels meet AA on the surfaces they sit on', (_name, t) => {
    for (const [fg, bg] of [
      [t.body, t.page], [t.muted, t.page], [t.muted, t.panel], [t.muted, t.surface], [t.muted, t.tealTint], [t.muted, t.sheet],
      [t.ink, t.surface], [t.secondary, t.panel], [t.tealText, t.tealTint], [t.tealText, t.pick], [t.ink, t.pick], [t.amberText, t.tealTint], [t.tealText, t.panel],
      [t.tealText, t.surface], [t.tealText, t.page], [t.amberText, t.amberTint], [t.india, t.indiaTint], [t.ink, t.dangerTint],
      [t.onAccent, t.teal], [t.secondary, t.meter], [t.onFloat, t.float], [t.onKept, t.keptTab], [t.amber, t.sheet], [t.body, t.listenLine],
    ] as const)
      expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });

  // Her handwriting reads on the page and on a card (R1-166): each pen colour 3:1 or more, as a mark that carries meaning.
  it.each(Object.entries(readerTheme))('%s: the pen’s colours are 3:1 on the page, a card and a trap’s box', (_name, t) => {
    for (const pen of [t.penInk, t.penRed, t.penBlue]) for (const bg of [t.page, t.surface, t.amberTint]) expect(contrast(pen, bg)).toBeGreaterThanOrEqual(3);
  });

  // The highlighter (R1-166, L5): over the page it reads as a highlighter's yellow, not an olive smear, and the words
  // under it still read (4.5:1). Judged on the colour it makes over the page at its opacity.
  it.each(Object.entries(readerTheme))('%s: the highlighter is a yellow wash the words read through', (_name, t) => {
    const wash = over(t.penHighlighter, PEN_HIGHLIGHTER_OPACITY, t.page);
    const { hue, sat } = hueSat(wash);
    expect(hue).toBeGreaterThanOrEqual(40);
    expect(hue).toBeLessThanOrEqual(55);
    expect(sat).toBeGreaterThanOrEqual(0.6);
    expect(contrast(t.body, wash)).toBeGreaterThanOrEqual(4.5);
  });

  // The doctor's tab on a kept whole thing is told from the page by its edge, not by its yellow (Decision Log D-59).
  it.each(Object.entries(readerTheme))('%s: the kept tab’s edge is 3:1 on the page and on a card', (_name, t) => {
    for (const bg of [t.page, t.surface]) expect(contrast(t.keptEdge, bg)).toBeGreaterThanOrEqual(3);
  });

  // The list's rail (board ReaderLayout, rule 4): the ring of a section still ahead is a mark, and the amber of a missed check is text.
  it.each(Object.entries(readerTheme))('%s: the list’s ring is 3:1 on the page, and a missed check reads on the page and the current row', (_name, t) => {
    expect(contrast(t.ring, t.page)).toBeGreaterThanOrEqual(3);
    for (const bg of [t.page, t.tealTint]) expect(contrast(t.amberText, bg)).toBeGreaterThanOrEqual(4.5);
    for (const bg of [t.page, t.tealTint]) expect(contrast(t.muted, bg)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('site tokens', () => {
  it.each([
    ['muted on white', siteColor.muted, siteColor.surface],
    ['muted on paper', siteColor.muted, siteColor.paper],
    ['teal text on paper', siteColor.tealText, siteColor.paper],
    ['teal text on its tint', siteColor.tealText, siteColor.tealTint],
    ['body on ink', siteColor.onInk, siteColor.ink],
    ['labels on ink', siteColor.onInkMuted, siteColor.ink],
    ['mint on ink', siteColor.mint, siteColor.ink],
    ['white on teal', '#FFFFFF', siteColor.teal],
    ['trap text on its tint', siteColor.trapText, siteColor.trapTint],
    ['muted on warm paper', siteColor.muted, siteColor.paperWarm],
    ['amber text on its tint', siteColor.amberText, siteColor.amberTint],
    ['white on ink (the header button)', '#FFFFFF', siteColor.ink],
  ])('%s meets AA 4.5:1', (_n, fg, bg) => {
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });
});
