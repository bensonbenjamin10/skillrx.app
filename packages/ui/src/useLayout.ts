import { useWindowDimensions } from 'react-native';
import { appLayoutFor, layoutFor, readerLayoutFor, type AppLayout, type ContentKind, type Layout, type ReaderLayout } from './layout';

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
