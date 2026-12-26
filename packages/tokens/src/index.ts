/**
 * Design tokens from the approved Claude Design canvas (10 Dec 2026). Screens use these names, never raw values.
 */
export const color = {
  ink: '#0F1B2D',
  text: '#1D2939',
  textSecondary: '#344054',
  muted: '#5F677A', // AA on the app frame and the reader page
  frame: '#F6F7F9', // neutral app frame
  surface: '#FFFFFF',
  page: '#FBF8F3', // the reader page only
  pageWarm: '#F5F1EA', // reader side panels
  border: '#EAECF0',
  line: '#E4E7EC', // choice cards, Rx bubbles and the step bar's track (boards "Where you stand", "Goal")
  control: '#D0D5DD', // input and option outlines
  chevron: '#98A2B3', // a row's chevron (boards Library*, Path*): drawing only, never text
  switchEdge: '#7D8696', // the off switch's edge: 3.6:1 on a card, so the switch is seen (board WebIslandKeys)
  onAccent: '#FFFFFF', // text on teal or ink
  pageBorder: '#EBE5DE',
  teal: '#0B7A6B', // Rx, primary actions
  tealText: '#075E52',
  tealTint: '#E7F3F1',
  tealWash: '#F4FAF8', // the lightest teal: a preview's moves on the Path's rail (board PlanTablet)
  tealLine: '#9FD3CA',
  amber: '#B45309', // traps and misses only: the meter is neutral (canon 07, board "Last 5 free minutes")
  amberText: '#9A4508',
  amberTint: '#FFF7ED',
  india: '#3B4A9E', // "India vs the textbook" label
  indiaTint: '#EEF1FB',
  danger: '#B42318',
  dangerStrong: '#D92D20',
  dangerTint: '#FEF3F2',
  skeleton: '#EEF0F3', // loading shapes (board "States")
  stateChip: '#F2F4F7', // the quiet status chip on a state card ("3 answers waiting to sync", "Checking · 0:42")
  // The dark side panel on wide screens (sign-in on web): text and step marks on ink.
  asideText: '#B6BFCC',
  asideMuted: '#8C97A8',
  asideLine: '#4C5B72',
  inkOutline: '#66768E', // an outlined button on the ink card (Today's day card): 3.7:1 on ink, where asideLine is 2.5:1 (D-53)
  asideActive: '#7FD4C6',
  // Today's session card (boards "Today", "Today, tablet", "Today, web"): an ink card with these on it.
  sessionLine: '#2C3B52', // the rail between steps, the divider above Rx's line
  sessionChip: '#1C2A3F', // "In today's note" section chips
  sessionReason: '#D0D5DD', // Rx's reason
  sessionMark: '#FFE08A', // the card's name and the step she is on
  // A tab's keys tip on the web's island (board WebIslandKeys): an ink pill with these on it.
  tipEdge: '#475467', // its hairline, so it shows over an ink card and where the system forces its colours
  tipQuiet: '#C9CED6', // "then", between the two keys
  tipKey: 'rgba(255,255,255,0.4)', // a key's outline
  onAccentSoft: '#E6F6F3', // the quiet part of a label on teal ("· 3 min", "in 3 days"): AA on teal at 12 px
  scrim: 'rgba(15,27,45,0.32)', // behind a card over the app
  meterTint: '#EEF0F3', // the reading meter's pill and the plan sheet's neutral surfaces (board "Last 5 free minutes")
  // Her plan before sign-up when she would finish after her exam (board OP4b, ADR-0034): an amber box on the ink card.
  lateTint: '#3D2A0B',
  lateEdge: '#93370D',
  lateText: '#FEDF89', // 11.9:1 on lateTint
} as const;

/**
 * The reader's three themes (boards "Reader, tablet" for Paper and "Reader, night" for the picker and Night). The note
 * page, its panels and everything drawn on them take their colours from the theme the doctor picked; the app frame
 * stays light in release 1. Amber still means traps and misses only, in every theme.
 */
const paper = {
  page: '#FBF8F3',
  surface: '#FFFFFF',
  panel: '#F5F1EA', // side panels: sections, explanation
  ink: '#0F1B2D', // headings, option text
  body: '#1D2939', // note prose
  secondary: '#344054',
  muted: '#5F677A', // labels, hints and page refs: AA on page, surface, panel and the quick check
  bar: '#F1ECE5', // the line under the top bar, panel edges
  track: '#E6DFD6', // progress track, unanswered warm-up dots
  ring: '#8A8275', // a section still ahead on the list's rail: a mark that carries meaning, 3:1 on the page
  border: '#EBE5DE', // tables, figures, cards on the page
  control: '#D0D5DD', // option outlines
  teal: '#0B7A6B',
  tealText: '#075E52',
  tealTint: '#E7F3F1', // a chosen option, the current section
  tealLine: '#9FD3CA', // concept underline
  selection: '#CDEBE5', // text the doctor is selecting for Ask Rx (the web's ::selection)
  tealRule: '#BFDFD9', // the lines between a quick check's options
  pick: '#CFE9E4', // the option picked, and the right one
  amber: '#B45309',
  amberText: '#9A4508',
  amberTint: '#FFF7ED',
  amberLine: '#F5D7B0', // the edge of an amber strip that floats over the note
  india: '#3B4A9E',
  indiaTint: '#EEF1FB',
  danger: '#D92D20',
  dangerTint: '#FEF3F2',
  onAccent: '#FFFFFF',
  sheet: '#FFFFFF', // the explanation sheet and the theme picker
  sheetBorder: '#EAECF0',
  float: '#0F1B2D', // a dark pill floating over the foot of the note (the selection's actions)
  onFloat: '#FFFFFF',
  floatEdge: '#0F1B2D', // its hairline: none on a light page, the raised surface's own at night
  floatLit: 'rgba(255,255,255,0.14)', // under the pointer
  floatPressed: 'rgba(255,255,255,0.22)',
  floatShadow: 'rgba(15,27,45,0.25)', // 0 6px 20px, as every pill and toast that floats over the note
  linkLit: '#E9DFD0', // the words that teach a concept, for a moment when a link opened the note there (board LinkOpenedPhone)
  listenLine: '#DDF0EC', // the sentence Listen is reading (boards Listen*, D-50): the reading line, behind the words
  keptWash: '#FFF1C2', // the doctor's own highlight on words (Decision Log D-59): yellow, with no number
  keptTab: '#FFD54A', // the tab on a kept whole thing, and the disc under Rx's number on one
  keptEdge: '#B8860B', // their 1 px edge: 3:1 on the page
  onKept: '#0F1B2D',
  // The doctor's own handwriting (boards PenTablet, PenStates; R1-166): the pen's three colours, 3:1 or more on the page.
  penInk: '#0F1B2D',
  penRed: '#C2410C',
  penBlue: '#1D4ED8',
  // The highlighter's yellow, drawn at PEN_HIGHLIGHTER_OPACITY over the words (a saturated yellow wash, never olive at night).
  penHighlighter: '#FFD54A',
  scrim: 'rgba(15,27,45,0.32)',
  meter: '#EEF0F3', // the neutral meter pill in the last free minutes (never amber)
} as const;

/** How see-through a highlighter stroke is: the words under it still read (tested with `penHighlighter` per theme). */
export const PEN_HIGHLIGHTER_OPACITY = 0.4;

export type ReaderTheme = { readonly [K in keyof typeof paper]: string };
export type ReaderThemeName = 'paper' | 'white' | 'night';

export const readerTheme: Record<ReaderThemeName, ReaderTheme> = {
  paper,
  white: { ...paper, page: '#FFFFFF', panel: '#F6F7F9', bar: '#EAECF0', track: '#EAECF0', border: '#EAECF0' },
  night: {
    page: '#1B1A18',
    surface: '#2A2826',
    panel: '#222120',
    ink: '#EDE8DF',
    body: '#DDD7CC',
    secondary: '#C9C3B8',
    muted: '#A19B90',
    bar: '#2E2C29',
    track: '#3A3835',
    ring: '#8A8479',
    border: '#2E2C29',
    control: '#3A3835',
    teal: '#3FA595',
    tealText: '#7FD4C6',
    tealTint: '#18302C',
    tealLine: '#2F5A53',
    selection: '#2F5A53',
    tealRule: '#2F5A53',
    pick: '#25483F',
    amber: '#E3A55E',
    amberText: '#E3A55E',
    amberTint: '#2E2418',
    amberLine: '#5C4526',
    india: '#B3BCF2',
    indiaTint: '#24273A',
    danger: '#F08A7E',
    dangerTint: '#3A2220',
    onAccent: '#0E1B19',
    sheet: '#2A2826',
    sheetBorder: '#3A3835',
    float: '#2A2826',
    onFloat: '#EDE8DF',
    floatEdge: '#3A3835',
    floatLit: 'rgba(255,255,255,0.14)',
    floatPressed: 'rgba(255,255,255,0.22)',
    floatShadow: 'rgba(0,0,0,0.5)',
    listenLine: '#1F3B36',
    keptWash: 'rgba(255,213,74,0.26)',
    keptTab: '#D9B23A',
    keptEdge: '#F0D36B',
    onKept: '#0F1B2D',
    penInk: '#EDE8DF',
    penRed: '#F2875E',
    penBlue: '#8DB0FF',
    penHighlighter: '#F5B800',
    scrim: 'rgba(0,0,0,0.5)',
    meter: '#2E2C29',
    linkLit: '#4A4237',
  },
};

/** The four dots a doctor's own label can wear (board SavedLabelsPhone; contracts' `SavedLabelColour`). Dots, never text. */
/**
 * A video's own stage (boards "Reader with media: video", ClipStates): it sits on black in every reading theme, so
 * these are the boards' colours, not the theme's. The poster, its play buttons and badges, and the player's box.
 */
export const stage = {
  black: '#000000', // the player's box and the poster under its picture
  onStage: '#FFFFFF', // words and marks on the poster
  playFace: 'rgba(255,255,255,0.92)', // our play button
  youtube: '#E62117', // YouTube's own play button (its brand, as the board draws it)
  ink: '#0F1B2D', // the play mark and "Try again" on a white face
  plate: 'rgba(15,27,45,0.85)', // a note over the poster ("Plays when you're online")
  chip: 'rgba(15,27,45,0.78)', // "Rx · 0:12 to 0:40" over the picture
  badge: 'rgba(0,0,0,0.75)', // the length in the corner
  track: 'rgba(255,255,255,0.25)', // the foot's track under Rx's stretch
  stretch: '#5FD0BE', // Rx's stretch of the video
} as const;

export const savedLabelDot = { purple: '#7A4CC2', amber: '#B45309', blue: '#2F5FD0', teal: '#0B7A6B' } as const;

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
/** Corner radii. `xs`: a line of text's loading shape; `card`: a quiet card (Today's week); `xxl`: a hero card (Today's session); `sheet`: a card over the screen. */
export const radius = { xs: 7, sm: 8, md: 12, lg: 14, card: 16, xl: 18, xxl: 20, sheet: 24, pill: 999 } as const;

/**
 * Depth (premium pass SH2): the page has none; a card (level 1) is white with a hairline and a 1-point shadow; what
 * floats above the page (level 2: the island, a sheet, a menu, a toast) adds a soft 24-point shadow. Today's session
 * is the one hero (ink, no shadow). Spread one whole level into a style; never split its parts across two styles.
 */
export const level = {
  card: { shadowColor: color.ink, shadowOpacity: 0.06, shadowRadius: 2, shadowOffset: { width: 0, height: 1 }, elevation: 1 },
  float: { shadowColor: color.ink, shadowOpacity: 0.12, shadowRadius: 24, shadowOffset: { width: 0, height: 8 }, elevation: 6 },
} as const;

/**
 * The opening's moving notes (ADR-0042): the sky behind them, from the first question (`night`) to the plan made
 * (`dawn`), top to bottom; the pages and what is drawn on them; and the panel's own few colours.
 */
export const openNotes = {
  night: ['#EDE4D3', '#F2EADC', '#F7F1E6'],
  dawn: ['#F6E3B4', '#FAEDCB', '#FCF5E4'],
  glow: '#FFF6DA',
  shade: 'rgba(120,96,60,0.12)', // over a page that is not in front
  shadow: 'rgba(80,60,30,0.22)',
  mark: '#FFF1A8', // the highlighter over a key line
  fever: '#C8372D',
  feverTint: '#FFF5F2',
  beatTint: '#FDEEEE',
  murmur: '#3B4A9E',
  murmurTint: '#EEF1FB',
  chartTint: '#F4FAF8',
  chartTrack: '#DFE9E6',
  chartMid: '#3FA595',
  bone: '#DFE5EA', // the lines of a page not spelled out
  boneQuiet: '#C3CCD6',
  outline: 'rgba(15,27,45,0.5)', // "I have an account" over the sky
  outlineFill: 'rgba(255,255,255,0.6)',
  examMonth: '#A1291F', // the month on the exam's flag
  late: '#7A3606', // Rx's words when the finish falls after the exam: 8:1 on lateTint
  lateTint: '#FFF3D6',
  sun: '#FFE08A', // the finish on the plan's track
  road: '#2C3B52', // the road to the exam on Me's ink card
  tile: '#FBF6EC', // what she kept, on paper
  tileDeep: '#F7F1E6', // a choice's drawing (where she stands, a degree)
  sand: '#DCCFB6', // a drawing's quiet part, a line between choices
  roadLate: '#E9CF9A',
  lateFill: '#B45309',
  badge: '#FFC94D', // today's ring and a day's count on Me
} as const;

/** Digits of one width (premium pass SH1): every count, time and date, so a number never shifts its line as it changes. */
export const numerals = { fontVariant: ['tabular-nums'] } as const;

/** Minimum touch target on every platform. */
export const touchTarget = 44;

/**
 * The type scale. Every text size in the apps comes from here (`pnpm rules` fails on a raw fontSize in a learner
 * screen). Section headings use `title` on every layout class; a big number uses `display`.
 */
export const type = {
  /** The days to her exam on the opening's plan (ADR-0042). */
  count: { size: 68, line: 70 },
  display: { size: 30, line: 36 },
  /** Every full-screen step's page title (sign-in, onboarding, first win, reminder; round 2, A10). */
  pageTitle: { size: 28, line: 34 },
  /** The open note's title beside the Library's list (board LibrarySide). */
  openTitle: { size: 38, line: 44 },
  /** The part's name over its notes, where the parts stand beside it (boards LibraryUpright, LibrarySide). */
  paneTitle: { size: 24, line: 30 },
  title: { size: 22, line: 28 },
  /** The open note's own title and its sections' headings: on a phone (boards ReaderPhoneOpen, ReaderPhoneBar), then on tablet and web. */
  noteTitle: { size: 32, line: 38 },
  noteHeading: { size: 28, line: 34 },
  noteHeadingWide: { size: 32, line: 38 },
  /** A sheet's name in the display face on a phone (the concept peek, board LinkPeekPhone). */
  headline: { size: 20, line: 26 },
  /** The large button's label, a card's lead line ("Community-acquired pneumonia"). */
  lead: { size: 17, line: 24 },
  body: { size: 16, line: 23 },
  /** UI labels: the medium button, list rows, option text. */
  label: { size: 15, line: 21 },
  /** The open note's prose at the middle text size (boards ReaderPhone, ReaderSide): on a phone, then on tablet and web. */
  read: { size: 18, line: 28 },
  readWide: { size: 20, line: 32 },
  /** A pearl or a mnemonic in the open note, and a question there on tablet and web (boards ReaderPhone, ReaderSideAnswered). */
  aside: { size: 17, line: 25 },
  asideWide: { size: 18, line: 27 },
  /** The note face outside the open note: recall, an explanation, a saved passage. */
  note: { size: 17, line: 27 },
  noteLarge: { size: 18, line: 29 },
  /** Secondary lines: hints, meta, page refs on the app frame. */
  caption: { size: 13, line: 18 },
  /** A number inside a 16-point mark (Rx's numbered marks): a glyph, not reading text, so it may sit under 13. */
  mark: { size: 12, line: 14 },
  /** The smallest text: tab labels, kicker labels, a rating's hint line. 13, as `caption` (premium pass SH1: nothing smaller). */
  small: { size: 13, line: 18 },
} as const;

export { siteColor, siteBreakpoint, siteLayout, sitePages, sitePens, siteShadow } from './site';
export { drawing, filmLook, filmWords, onDrawing, updateType } from './updates';
