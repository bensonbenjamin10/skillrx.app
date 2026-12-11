import type { ReactNode, RefObject } from 'react';
import { ScrollView, StyleSheet, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useReaderLayout } from './useLayout';

/** What the reader needs of its scroll view: to scroll to a place in the note. */
export interface Scroller {
  scrollTo(options: { x?: number; y?: number; animated?: boolean }): void;
}

export interface ReaderScreenProps {
  /** The note, top to bottom: it scrolls in the column, at the measure the layout seam gives. */
  children: ReactNode;
  /** The page colour of the reading theme (a `readerTheme` token). */
  background: string;
  /** Pinned above the note: the reader's top bar. */
  header?: ReactNode;
  /** The section list, left of the column where the window has room (width from the seam). */
  sections?: ReactNode;
  /**
   * The explanation panel, right of the column where the window has room (width from the seam). Null until there is
   * something in it: the space stays open page, with no placeholder.
   */
  panel?: ReactNode;
  /** Drawn over everything: the theme picker, the explanation sheet. */
  overlay?: ReactNode;
  /** Colour of the lines between the column and its side panels. */
  edge?: string;
  scrollRef?: RefObject<Scroller | null>;
  onScroll?: (e: NativeSyntheticEvent<NativeScrollEvent>) => void;
}

/**
 * The note reader's frame (CLAUDE.md §3 rule 9): full viewport, safe area, the column's measure and the side panels all
 * come from the layout seam (`readerLayoutFor`); the reader never measures the window itself.
 */
export function ReaderScreen({ children, background, header, sections, panel, overlay, edge, scrollRef, onScroll }: ReaderScreenProps) {
  const { gutter, contentWidth, markLane, sectionsWidth, panelWidth } = useReaderLayout();
  const line = edge ? { borderColor: edge } : null;
  return (
    <SafeAreaView style={[styles.root, { backgroundColor: background }]} edges={['top', 'bottom', 'left', 'right']}>
      {header}
      <View style={styles.row}>
        {sectionsWidth > 0 && sections ? <View style={[styles.sections, line, { width: sectionsWidth }]}>{sections}</View> : null}
        <ScrollView
          ref={(r) => {
            if (scrollRef) scrollRef.current = r;
          }}
          style={styles.fill}
          onScroll={onScroll}
          scrollEventThrottle={64}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.scroll, { paddingLeft: gutter + markLane, paddingRight: gutter }]}
        >
          <View style={{ width: contentWidth, alignSelf: 'center' }}>{children}</View>
        </ScrollView>
        {/* No panel yet (nothing to explain): its width stays as open page, so the column never moves when one opens. */}
        {panelWidth > 0 ? panel ? <View style={[styles.panel, line, { width: panelWidth }]}>{panel}</View> : <View style={{ width: panelWidth }} /> : null}
      </View>
      {overlay}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  row: { flex: 1, flexDirection: 'row', minHeight: 0 },
  fill: { flex: 1 },
  scroll: { flexGrow: 1, paddingBottom: 48 },
  sections: { borderRightWidth: 1 },
  panel: { borderLeftWidth: 1 },
});
