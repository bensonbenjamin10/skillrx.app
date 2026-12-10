/**
 * Design tokens from the approved Claude Design canvas (10 Dec 2026). Screens use these names, never raw values.
 * Night values are the reader's Night theme; the app frame stays light in release 1.
 */
export const color = {
  ink: '#0F1B2D',
  text: '#1D2939',
  textSecondary: '#344054',
  muted: '#5F677A', // AA on the app frame and the reader page
  faint: '#8A8F99', // page refs only, never body text
  frame: '#F6F7F9', // neutral app frame
  surface: '#FFFFFF',
  page: '#FBF8F3', // the reader page only
  pageWarm: '#F5F1EA', // reader side panels
  border: '#EAECF0',
  line: '#E4E7EC', // choice cards, Rx bubbles and the step bar's track (boards "Where you stand", "Goal")
  control: '#D0D5DD', // input and option outlines
  onAccent: '#FFFFFF', // text on teal or ink
  pageBorder: '#EBE5DE',
  teal: '#0B7A6B', // Rx, primary actions
  tealText: '#075E52',
  tealTint: '#E7F3F1',
  tealLine: '#9FD3CA',
  amber: '#B45309', // traps, misses and the meter only
  amberText: '#9A4508',
  amberTint: '#FFF7ED',
  india: '#3B4A9E', // "India vs the textbook" label
  indiaTint: '#EEF1FB',
  danger: '#B42318',
  dangerStrong: '#D92D20',
  dangerTint: '#FEF3F2',
  skeleton: '#EEF0F3', // loading shapes (board "States")
  // The dark side panel on wide screens (sign-in on web): text and step marks on ink.
  asideText: '#B6BFCC',
  asideMuted: '#8C97A8',
  asideLine: '#4C5B72',
  asideActive: '#7FD4C6',
} as const;

export const night = {
  page: '#1C1C1E',
  text: '#E6E1DA',
  muted: '#A8A29A',
  teal: '#4FC3AE',
  border: '#33302C',
} as const;

/**
 * Font families, one per weight: React Native picks a font file by family name, not by fontWeight, so screens
 * never set fontWeight with these. The learner app loads exactly these files at start.
 */
export const font = {
  heading: 'SpaceGrotesk_600SemiBold',
  headingBold: 'SpaceGrotesk_700Bold',
  ui: 'Inter_400Regular',
  uiMedium: 'Inter_500Medium',
  uiSemibold: 'Inter_600SemiBold',
  note: 'SourceSerif4_400Regular',
  noteSemibold: 'SourceSerif4_600SemiBold',
} as const;

/** 4-pt scale. */
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32 } as const;
export const radius = { sm: 8, md: 12, lg: 14, xl: 18, pill: 999 } as const;

/** Minimum touch target on every platform. */
export const touchTarget = 44;

export const type = {
  display: { size: 30, line: 36 },
  title: { size: 22, line: 28 },
  body: { size: 16, line: 23 },
  note: { size: 17, line: 27 }, // phone; tablet and web 18/29
  noteLarge: { size: 18, line: 29 },
  caption: { size: 13, line: 18 },
} as const;
