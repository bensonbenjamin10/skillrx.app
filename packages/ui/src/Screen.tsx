import { color } from '@skillrx/tokens';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { ContentKind } from './layout';
import { useLayout } from './useLayout';

export interface ScreenProps {
  children: ReactNode;
  /** What the main column holds; sets its width on tablet and web. */
  kind?: ContentKind;
  /** The reader sits on the cream page; everything else on the neutral frame. */
  surface?: 'frame' | 'page';
  scroll?: boolean;
  /** Pinned below the content (primary actions), inside the safe area. */
  footer?: ReactNode;
  /** A side panel beside the column, shown on desktop only (width from the layout seam). */
  aside?: ReactNode;
  /** Put the column on a white card on tablet; phones stay edge to edge, desktop sits beside its side panel. */
  card?: boolean;
  /** A bar across the whole window above the content, inside the safe area (daily recall's close and progress). */
  header?: ReactNode;
  /** Drawn over the scrolling area, above any pinned footer (a `Toast`); it takes no touches outside itself. */
  overlay?: ReactNode;
  /**
   * The height of actions held at the foot of the column inside the scrolling area (daily recall's rating buttons on a
   * wide tablet): the overlay sits above them, never over them. Pinned footers need nothing: the overlay ends above them.
   */
  overlayClear?: number;
}

/** The scrolling area's padding above and below the column. */
const SCROLL_PAD = 24;

/** Every screen starts here: safe area, surface, gutters and content width are inherited, never re-decided. */
export function Screen({ children, kind = 'feed', surface = 'frame', scroll = true, footer, aside, card, header, overlay, overlayClear = 0 }: ScreenProps) {
  const { gutter, contentWidth, asideWidth, layoutClass } = useLayout(kind, !!aside);
  const carded = !!card && layoutClass === 'tablet';
  const column = { width: contentWidth, alignSelf: 'center' as const };
  const bg = { backgroundColor: surface === 'page' ? color.page : color.frame };
  const body = <View style={[styles.column, column, carded && styles.card]}>{children}</View>;
  const scroller = scroll ? (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.scroll, carded && styles.centered, { paddingHorizontal: gutter }]}>
      {body}
    </ScrollView>
  ) : (
    <View style={[styles.scroll, styles.fill, { paddingHorizontal: gutter }]}>{body}</View>
  );
  const main = (
    <View style={styles.fill}>
      {header}
      {/* Always the same tree, so an overlay coming and going never remounts the content under it. */}
      <View style={styles.fill}>
        {scroller}
        {overlay ? <View pointerEvents="box-none" style={[styles.overlay, { bottom: overlayClear > 0 ? overlayClear + SCROLL_PAD : 0 }]}>{overlay}</View> : null}
      </View>
      {footer ? <View style={[column, styles.footer]}>{footer}</View> : null}
    </View>
  );
  return (
    <SafeAreaView style={[styles.root, bg]} edges={['top', 'bottom', 'left', 'right']}>
      {asideWidth > 0 ? (
        <View style={styles.row}>
          <View style={{ width: asideWidth }}>{aside}</View>
          {main}
        </View>
      ) : (
        main
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0 },
  row: { flex: 1, flexDirection: 'row' },
  fill: { flex: 1 },
  scroll: { flexGrow: 1, paddingTop: SCROLL_PAD, paddingBottom: SCROLL_PAD },
  centered: { justifyContent: 'center' },
  column: { flexGrow: 1 },
  card: {
    flexGrow: 0,
    backgroundColor: color.surface,
    borderColor: color.border,
    borderWidth: 1,
    borderRadius: 20,
    padding: 32,
  },
  footer: { paddingBottom: 16, paddingTop: 8 },
});
