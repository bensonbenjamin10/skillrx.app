/**
 * The public website's tokens (apps/website), from the approved home page boards (canvas "SkillRx website mockup",
 * version 1797173737-18ad, approved by Benson 13 Dec 2026, 21:19 IST). The site shares the app's teal, ink and page;
 * these are the colours and sizes only the site uses. The site turns them into CSS variables (apps/website/src/tokens-css.ts).
 */
export const siteColor = {
  ink: '#0F1B2D', // headings, the dark sections and the plan result
  text: '#344054', // body copy
  muted: '#5F677A', // captions, labels, "a year"
  line: '#E4E7EC', // card edges and dividers
  control: '#98A2B3', // a field's or an outline button's edge
  paper: '#FBF8F3', // the hero, the note card, the questions band
  surface: '#FFFFFF',
  teal: '#0B7A6B', // the Rx circle, primary buttons, ticks
  tealText: '#075E52', // kickers and teal words on white
  tealTint: '#E7F3F1', // the app's tealTint // "From your note" chips
  focusRing: 'rgba(11,122,107,.15)', // the ring around a focused field
  mint: '#9BE3D6', // teal words on ink ("Tonight:", "Rx" in the name, kickers on ink)
  onInk: '#C9D2DE', // body copy on ink
  onInkMuted: '#AEB8C6', // labels on ink ("First mock")
  inkLine: 'rgba(255,255,255,.14)', // dividers on ink
  inkRule: 'rgba(155,227,214,.45)', // the rule over each "Why SkillRx" column
  ghostEdge: 'rgba(255,255,255,.45)', // the outline button on ink
  selection: '#CFEBE5', // the selected line in the sample note
  tableHead: '#F6F1E8', // the head row of Rx's table
  trapTint: '#FFF6E0', // the "diagnosis of exclusion" box in the sample note
  trapLine: '#F1DFAE',
  trapText: '#7A5300',
  slotLine: '#E7C66B', // the dashed edge of a fact Benson still has to supply (amber slot)
  danger: '#B42318',
  fieldLocked: '#F6F7F9', // the Ask Rx field while Rx answers (board DemoWeb, state 1)
  fieldLockedEdge: '#D0D5DD',
  skeleton: '#D9DDE3', // the bars while Rx reads
  tealTrack: 'rgba(11,122,107,.15)', // the track under the mark's reading arc
  scrim: 'rgba(15,27,45,.45)', // behind the Cookie choices panel (consent boards, version 1797189715-a151)
  // Brand board v1 ("Take as prescribed", Benson 16 Dec 2026) and the home restyle boards (approved 17 Dec 2026).
  pen: '#C2410C', // the one pen-ink loop or underline on paper
  penNight: '#FB923C', // the pen mark on ink
  marginRule: '#E3D3C4', // the paper's margin rule down the hero and the sample note
  paperWarm: '#F5F1EA', // the Ask Rx band
  pageBorder: '#EBE5DE', // card and band edges on paper
  ruleStrong: '#D0D5DD', // the Rx slip's edge and its dashed tear line, the plan rail
  sessionLine: '#2C3B52', // dividers between "The SkillRx way" points
  amber: '#B45309', // the sample note's trap strip
  amberText: '#9A4508',
  amberTint: '#FFF7ED',
} as const;

/** Breakpoints of the boards (phone 390, tablet upright 834, tablet sideways 1194, web 1440); `nav`: the header's links fit from here. */
export const siteBreakpoint = { portrait: 600, nav: 720, tablet: 1024, wide: 1280 } as const;

/** Shadows of the boards: a card over the page (the plan, Rx's answer) and a quiet card (a plan offer). */
export const siteShadow = {
  lifted: '0 30px 60px -30px rgba(15,27,45,.25), 0 8px 20px -10px rgba(15,27,45,.12)',
  liftedSoft: '0 30px 60px -30px rgba(15,27,45,.25)',
  quiet: '0 1px 2px rgba(16,24,40,.05), 0 4px 12px -4px rgba(16,24,40,.06)',
  banner: '0 24px 48px -12px rgba(15,27,45,.28), 0 4px 12px -4px rgba(15,27,45,.12)', // the cookie banner
  panel: '0 30px 60px -20px rgba(15,27,45,.35)', // the Cookie choices panel
  knob: '0 1px 3px rgba(16,24,40,.25)', // a switch's knob
} as const;

/** The widest content column (1440 board: 120 px each side) and the side gutters below it. */
export const siteLayout = { content: 1200, gutterPhone: 20, gutterPortrait: 48, gutterTablet: 57 } as const;
