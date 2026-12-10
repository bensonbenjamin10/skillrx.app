/**
 * THE layout seam (CLAUDE.md §3 rule 9). Every screen gets its layout class, gutters and content width from here,
 * through useLayout() and <Screen>. No screen measures the window or invents a width.
 */
export type LayoutClass = 'phone' | 'tablet' | 'desktop';

/** What a screen's main column holds; each kind has one width per layout class. */
export type ContentKind = 'feed' | 'form' | 'reader';

export const BREAKPOINTS = { tablet: 600, desktop: 1200 } as const;

export function layoutClassFor(width: number): LayoutClass {
  if (width >= BREAKPOINTS.desktop) return 'desktop';
  if (width >= BREAKPOINTS.tablet) return 'tablet';
  return 'phone';
}

const GUTTER: Record<LayoutClass, number> = { phone: 20, tablet: 32, desktop: 40 };

/** Max content width. `null` = the full width between gutters. The reader keeps a comfortable measure. */
const MAX_WIDTH: Record<ContentKind, Record<LayoutClass, number | null>> = {
  feed: { phone: null, tablet: 760, desktop: 1160 },
  form: { phone: null, tablet: 520, desktop: 520 },
  reader: { phone: null, tablet: 680, desktop: 620 },
};

export interface Layout {
  layoutClass: LayoutClass;
  gutter: number;
  /** The width the content column actually gets, after gutters and the cap. */
  contentWidth: number;
}

export function layoutFor(width: number, kind: ContentKind): Layout {
  const layoutClass = layoutClassFor(width);
  const gutter = GUTTER[layoutClass];
  const available = Math.max(0, width - gutter * 2);
  const cap = MAX_WIDTH[kind][layoutClass];
  return { layoutClass, gutter, contentWidth: cap === null ? available : Math.min(cap, available) };
}
