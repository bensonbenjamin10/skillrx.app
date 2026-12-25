import { createContext, useContext } from 'react';
import { Platform, useWindowDimensions } from 'react-native';
import { appLayoutFor, buttonRowStacksAt, cardedFor, chipsPerRowFor, formTopFor, layoutFor, recallLayoutFor, sheetLayoutFor, type AppLayout, type ContentKind, type Layout, type RecallLayout, type SheetLayout } from './layout';
import { meLayoutFor, type MeLayout } from './meLayout';
import { openLayoutFor, type OpenLayout } from './openLayout';
import { libraryLayoutFor, type LibraryLayout } from './libraryLayout';
import { readerLayoutFor, type ReaderLayout } from './readerLayout';
import { todayLayoutFor, type TodayLayout } from './todayLayout';
import { updatesLayoutFor, type UpdatesLayout } from './updatesLayout';
import { besidePanelFor, panelFitsFor, panelPlaceFor, type BesidePanel, type PanelPlace } from './panel';

/** The layout for the current window. Re-renders on rotate and resize (iPad windows, browser windows). */
export function useLayout(kind: ContentKind = 'feed', aside = false): Layout {
  const { width } = useWindowDimensions();
  return layoutFor(width, kind, aside);
}

/**
 * Whether `<Screen kind card>` is on its card in the current window ({@link cardedFor}): for content that sits
 * differently on the card (Welcome's brand row takes the card's padding as its top margin, R4-10).
 */
export function useCarded(kind: ContentKind = 'feed', aside = false): boolean {
  return cardedFor(useLayout(kind, aside));
}

/** Whether a row of buttons stacks in the current window (below 360 wide; see {@link buttonRowStacksAt}). */
export function useButtonRowStacks(): boolean {
  const { width } = useWindowDimensions();
  return buttonRowStacksAt(width);
}

/**
 * A value that changes whenever the window is resized or turned, and at no other time: for telling a change inside the
 * window (a panel opening) from the window itself changing. It says nothing of the window's size; the layouts do.
 */
export function useWindowShape(): string {
  const { width, height } = useWindowDimensions();
  return `${width}x${height}`;
}

/** The foot of the window, for telling whether a part of a page has come into view. It is no measure to lay out by. */
export const useWindowFoot = (): number => useWindowDimensions().height;

/** Whether the reader's side panel is open: set by `ReaderScreen` for everything inside it. */
export const ReaderPanelOpen = createContext(false);

/** Whether the doctor has put the section list away with the top bar's Contents button: set by `ReaderScreen` for everything inside it. */
export const ReaderListHidden = createContext(false);

/**
 * The note reader's frame for the current window, whether its panel is open and whether the list is put away: inside
 * `ReaderScreen`, as it says; outside it (the screen that renders `ReaderScreen`), pass `panelOpen` and `listHidden`
 * as that screen is about to render it, or the frame is the closed one while the panel is open (review M3).
 */
export function useReaderLayout(panelOpen?: boolean, listHidden?: boolean): ReaderLayout {
  const { width, height } = useWindowDimensions();
  const inside = useContext(ReaderPanelOpen);
  const hidden = useContext(ReaderListHidden);
  return readerLayoutFor(width, panelOpen ?? inside, height, Platform.OS === 'web', listHidden ?? hidden);
}

/**
 * The signed-in app's frame for the current window: the navigation's kind, the main column, one or two columns. With
 * `reserve`, the frame of the window less that many points at its side (a panel beside the page, `AppScreen.panel`).
 */
export function useAppLayout(reserve = 0): AppLayout {
  const { width, height } = useWindowDimensions();
  return appLayoutFor(width - reserve, height, Platform.OS === 'web');
}

/** The Library's panes for the current window ({@link libraryLayoutFor}); re-renders on rotate and resize. */
export function useLibraryLayout(): LibraryLayout {
  const { width, height } = useWindowDimensions();
  return libraryLayoutFor(width, height, Platform.OS === 'web');
}

/** A card over the screen for the current window: a bottom sheet on phones, a centred card at most 640 wide on tablet and web. */
export function useSheetLayout(): SheetLayout {
  const { width } = useWindowDimensions();
  return sheetLayoutFor(width);
}

/**
 * The doctor's text size setting as a multiplier of the type scale (1 by default; larger at accessibility sizes), read
 * in the seam like the window: anything that estimates text width from the type scale scales it by this.
 */
export function useFontScale(): number {
  const { fontScale } = useWindowDimensions();
  return fontScale > 0 ? fontScale : 1;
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
 * the web from `(pointer: fine)`; false where there is no such query (phone and tablet apps, a server render). `any`:
 * whether any pointer is fine (a tablet with a trackpad keyboard), not only the primary one.
 */
export function hasFinePointer(any = false): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(any ? '(any-pointer: fine)' : '(pointer: fine)').matches;
}

/**
 * How many equal chips share a row in the current window's column (see {@link chipsPerRowFor}). A tablet card's padding
 * still leaves its column far wider than four chips need.
 */
export function useChipsPerRow(count: number, kind: ContentKind, aside = false): number {
  const { width } = useWindowDimensions();
  return chipsPerRowFor(layoutFor(width, kind, aside).contentWidth, count);
}

/** Whether a panel fits beside the app's page in the current window ({@link panelFitsFor}); re-renders on rotate and resize. */
export function usePanelFits(): boolean {
  const { width, height } = useWindowDimensions();
  return panelFitsFor(width, height, Platform.OS === 'web');
}

/** Where a panel's work opens in the current window ({@link panelPlaceFor}); re-renders on rotate and resize. */
export function usePanelPlace(): PanelPlace {
  const { width, height } = useWindowDimensions();
  return panelPlaceFor(width, height, Platform.OS === 'web');
}

/** Where the web page stands beside a panel in the current window ({@link besidePanelFor}). */
export function useBesidePanel(): BesidePanel {
  const { width, height } = useWindowDimensions();
  return besidePanelFor(width, appLayoutFor(width, height, Platform.OS === 'web'));
}
/** The opening's frame for the current window ({@link openLayoutFor}): the panel, the scene behind it, what Rx says. */
export function useOpenLayout(): OpenLayout & { width: number; height: number } {
  const { width, height } = useWindowDimensions();
  return { ...openLayoutFor(width, height), width, height };
}

/** Me's page for the current window ({@link meLayoutFor}). */
export function useMeLayout(): MeLayout & { width: number } {
  const { width, height } = useWindowDimensions();
  return { ...meLayoutFor(width, height), width };
}
/** The measures of daily updates in this window ({@link updatesLayoutFor}). */
export function useUpdatesLayout(): UpdatesLayout {
  return updatesLayoutFor(useWindowDimensions().width);
}

/** Today's open page in the current window ({@link todayLayoutFor}), for the frame Today is drawn in. */
export function useTodayLayout(frame: Pick<AppLayout, 'layoutClass' | 'contentWidth'>, two: boolean): TodayLayout {
  return todayLayoutFor(frame, two, useWindowDimensions().height);
}
