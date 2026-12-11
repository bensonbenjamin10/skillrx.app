import { useWindowDimensions } from 'react-native';
import { appLayoutFor, chipsPerRowFor, dialogLayoutFor, formTopFor, layoutFor, readerLayoutFor, recallLayoutFor, sheetLayoutFor, type AppLayout, type ContentKind, type DialogLayout, type Layout, type ReaderLayout, type RecallLayout, type SheetLayout } from './layout';

/** The layout for the current window. Re-renders on rotate and resize (iPad windows, browser windows). */
export function useLayout(kind: ContentKind = 'feed', aside = false): Layout {
  const { width } = useWindowDimensions();
  return layoutFor(width, kind, aside);
}

/** The note reader's frame for the current window: column, section list and explanation panel. */
export function useReaderLayout(): ReaderLayout {
  const { width } = useWindowDimensions();
  return readerLayoutFor(width);
}

/** The signed-in app's frame for the current window: navigation kind and width, main column, one or two columns. */
export function useAppLayout(): AppLayout {
  const { width } = useWindowDimensions();
  return appLayoutFor(width);
}

/** A card over the screen for the current window: a bottom sheet on phones, a centred dialog on tablet and web. */
export function useDialogLayout(): DialogLayout {
  const { width } = useWindowDimensions();
  return dialogLayoutFor(width);
}

/** A bottom sheet for the current window: edge to edge on phones, centred and at most 640 wide on tablet and web. */
export function useSheetLayout(): SheetLayout {
  const { width } = useWindowDimensions();
  return sheetLayoutFor(width);
}

/** Daily recall's frame for the current window: the card's column, the note beside it on the web, where the buttons go. */
export function useRecallLayout(): RecallLayout {
  const { width } = useWindowDimensions();
  return recallLayoutFor(width);
}

/** How far below the top a form or conversation starts on tablet and web (0 on phones); see {@link formTopFor}. */
export function useFormTop(): number {
  const { width, height } = useWindowDimensions();
  return formTopFor(width, height);
}

/**
 * Whether the primary pointer is fine (a mouse or trackpad), read in the seam like every other device question: on
 * the web from `(pointer: fine)`; false where there is no such query (phone and tablet apps, a server render).
 */
export function hasFinePointer(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(pointer: fine)').matches;
}

/**
 * How many equal chips share a row in the current window's column (see {@link chipsPerRowFor}). A tablet card's padding
 * still leaves its column far wider than four chips need.
 */
export function useChipsPerRow(count: number, kind: ContentKind, aside = false): number {
  const { width } = useWindowDimensions();
  return chipsPerRowFor(layoutFor(width, kind, aside).contentWidth, count);
}
