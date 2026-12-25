/**
 * Daily updates (ADR-0038; boards "Daily updates" approved 25 Dec 2026). `drawing`: what each named paint of a drawing
 * is (contracts' `PAINTS`), so an update's pictures, animations and films keep one palette and no colour is ever stored.
 */
export const drawing = {
  ink: '#0F1B2D',
  paper: '#FFFFFF',
  label: '#344054',
  teal: '#0B7A6B',
  tealText: '#075E52',
  tealMid: '#3FA595',
  tealSoft: '#7FD4C6',
  tealTint: '#E7F3F1',
  tealWash: '#F4FAF8',
  gold: '#F2C14E',
  skin: '#F3D9C6',
  skinDeep: '#E6BFA5',
  skinShade: '#D8A98C',
  tissue: '#F6C9BF',
  tissuePale: '#FBE6DF',
  blood: '#C8372D',
  bloodSoft: '#E98177',
  blueTint: '#EEF1FB',
  blue: '#3B4A9E',
  night: '#24344C',
  amberTint: '#FFF7ED',
  grey: '#8C97A8',
  plum: '#D98BB0',
  plumDeep: '#8A3E66',
} as const;

/** The sizes only an update's boards use; everything else on them is `type`'s. */
export const updateType = {
  /** An update's title: on a phone, then on tablet and web. */
  title: { size: 29, line: 35 },
  titleWide: { size: 36, line: 43 },
  /** A heading inside it. */
  heading: { size: 23, line: 29 },
  /** Its name on See all, and on Today's row. */
  story: { size: 21, line: 27 },
  tile: { size: 16, line: 21 },
  /** The line under a title, a table's cells, a film's caption. */
  meta: { size: 14, line: 20 },
} as const;

/** What stands on a drawing: the pill that says it moves, a film's play circle and its length. */
export const onDrawing = { pill: 'rgba(15,27,45,0.85)', play: 'rgba(255,255,255,0.94)', length: 'rgba(0,0,0,0.75)', words: '#FFFFFF' } as const;
