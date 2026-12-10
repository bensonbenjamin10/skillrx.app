import { useWindowDimensions } from 'react-native';
import { layoutFor, type ContentKind, type Layout } from './layout';

/** The layout for the current window. Re-renders on rotate and resize (iPad windows, browser windows). */
export function useLayout(kind: ContentKind = 'feed'): Layout {
  const { width } = useWindowDimensions();
  return layoutFor(width, kind);
}
