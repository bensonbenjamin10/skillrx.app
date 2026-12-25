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
  navy: '#0B2F52',
  sky: '#6FE0FF',
  aqua: '#1C9BE6',
  mint: '#38E6C3',
  coral: '#FF8A5C',
  rose: '#FF5A6E',
  crimson: '#C81F45',
  violet: '#5B35D5',
  lilac: '#CDBFFF',
  sun: '#FFD166',
  amber: '#FFB02E',
  cocoa: '#8A4B3A',
} as const;

/** What a film's scene stands on (contracts' `FILM_LOOKS`): its colour from top to foot, and two large soft rounds drifting over it. */
export const filmLook = {
  ocean: { top: '#14B39C', foot: '#0A5F70', round: '#C9FFF1' },
  deep: { top: '#0B2F52', foot: '#0A1830', round: '#17A08C' },
  ember: { top: '#FF8A5C', foot: '#D23A5C', round: '#FFE1A8' },
  dusk: { top: '#5B35D5', foot: '#23125F', round: '#FF7AC6' },
  sunrise: { top: '#FFB02E', foot: '#E4572E', round: '#FFF3C4' },
  azure: { top: '#2B8CF0', foot: '#12307A', round: '#8FF0FF' },
} as const;

/** The words under a film's picture, and the shade that holds them. */
export const filmWords = { title: { size: 26, line: 31 }, line: { size: 16, line: 22 }, flow: { size: 19, line: 26 }, figure: '#FFD36B', shade: '#04101E', ink: '#FFFFFF', soft: '#E6F4F3', track: 'rgba(255,255,255,0.3)' } as const;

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
  /** The one number to keep. */
  number: { fontSize: 46, lineHeight: 54 },
  /** The line under a title, a table's cells, a film's caption. */
  meta: { size: 14, line: 20 },
} as const;

/** What stands on a drawing: the pill that says it moves, a film's play circle and its length. */
export const onDrawing = { pill: 'rgba(15,27,45,0.85)', play: 'rgba(255,255,255,0.94)', length: 'rgba(0,0,0,0.75)', words: '#FFFFFF' } as const;
