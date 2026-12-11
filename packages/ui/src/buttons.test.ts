import { describe, expect, it } from 'vitest';
import { APP_BUTTON_COLORS, BUTTON_SIZE, defaultSize, disabledLook, fillsWidth, labelColor } from './buttons';

describe('button family', () => {
  it('has two sizes on one radius: lg 52 at 17, md 44 at 15', () => {
    expect(BUTTON_SIZE.lg).toMatchObject({ height: 52, radius: 14, font: 17 });
    expect(BUTTON_SIZE.md).toMatchObject({ height: 44, radius: 14, font: 15 });
  });
  it('sizes a link like the words around it (md) and other actions at lg, unless the screen says', () => {
    expect(defaultSize('link')).toBe('md');
    for (const v of ['primary', 'secondary', 'onDark', 'chip'] as const) expect(defaultSize(v)).toBe('lg');
  });
  it('never sizes a main action by its words', () => {
    expect(fillsWidth('primary')).toBe(true);
    expect(fillsWidth('secondary')).toBe(true);
    expect(fillsWidth('onDark')).toBe(true);
    expect(fillsWidth('link')).toBe(false);
    expect(fillsWidth('chip')).toBe(false);
  });
  it('draws links and outlines in teal text, filled buttons in white, a chosen chip inverted', () => {
    const c = APP_BUTTON_COLORS;
    expect(labelColor('link', c)).toBe(c.text);
    expect(labelColor('secondary', c)).toBe(c.text);
    expect(labelColor('primary', c)).toBe(c.onAccent);
    expect(labelColor('chip', c, true)).toBe(c.onSelected);
    expect(labelColor('chip', c, false)).toBe(c.chipText);
  });
  it('draws a disabled button on a neutral fill with muted words, never a faded teal', () => {
    const c = APP_BUTTON_COLORS;
    for (const v of ['primary', 'secondary', 'onDark'] as const) expect(disabledLook(v, c)).toEqual({ fill: c.disabledFill, label: c.disabledText });
    expect(disabledLook('link', c)).toEqual({ fill: null, label: c.disabledText });
    expect(disabledLook('chip', c)).toEqual({ fill: null, label: c.disabledText });
    expect(c.disabledFill).not.toBe(c.accent);
  });

});
