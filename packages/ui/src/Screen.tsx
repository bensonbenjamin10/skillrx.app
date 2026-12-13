import { color } from '@skillrx/tokens';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { cardedFor, type ContentKind } from './layout';
import { useFormTop, useLayout } from './useLayout';

export interface ScreenProps {
  children: ReactNode;
  /** What the main column holds; sets its width on tablet and web. */
  kind?: ContentKind;
  /** The reader sits on the cream page; everything else on the neutral frame. */
  surface?: 'frame' | 'page';
  scroll?: boolean;
  /**
   * The screen's main actions. Phones pin them below the content, inside the safe area; on tablet and web a form or a
   * conversation keeps them inside its column (on the card), right under what they act on.
   */
  footer?: ReactNode;
  /**
   * false: the footer follows the content on phones too, never pinned. For a step whose action commits a choice made
   * above it (the first win's "Set reminder"): pinned, a short phone shows the action with the choice below the fold,
   * and one tap commits a time the doctor never saw (round 4, R4-02).
   */
  pinFooter?: boolean;
  /** A side panel beside the column, shown on desktop only (width from the layout seam). */
  aside?: ReactNode;
  /** Put the column on a white card on tablet and web; phones stay edge to edge, a web step with a side panel sits beside it. */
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
/** Room under a carded column at the end of the scroll. */
const CARD_FOOT = 40;

/** Every screen starts here: safe area, surface, gutters and content width are inherited, never re-decided. */
export function Screen({ children, kind = 'feed', surface = 'frame', scroll = true, footer, pinFooter = true, aside, card, header, overlay, overlayClear = 0 }: ScreenProps) {
  const { gutter, contentWidth, asideWidth, layoutClass } = useLayout(kind, !!aside);
  const formTop = useFormTop();
  const form = kind === 'form' || kind === 'chat';
  // The white card from a tablet up; on the web a step beside its dark side panel is framed by the panel instead (A3-17).
  const carded = !!card && cardedFor({ layoutClass, asideWidth });
  // Tablet and web forms: actions inside the column, under the content; only phones pin them.
  const inlineFooter = !!footer && ((form && layoutClass !== 'phone') || !pinFooter);
  const column = { width: contentWidth, alignSelf: 'center' as const };
  const bg = { backgroundColor: surface === 'page' ? color.page : color.frame };
  const body = (
    <View style={[styles.column, column, carded && styles.card, carded && !scroll && styles.cardFit]}>
      {children}
      {inlineFooter ? <View style={layoutClass === 'phone' ? styles.followingFooter : styles.inlineFooter}>{footer}</View> : null}
    </View>
  );
  // A card never runs to the window's bottom edge: at least CARD_FOOT under it once scrolled to the end (R4-10).
  const top = form ? { paddingTop: SCROLL_PAD + formTop, ...(carded ? { paddingBottom: CARD_FOOT } : null) } : null;
  const scroller = scroll ? (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.scroll, top, { paddingHorizontal: gutter }]}>
      {body}
    </ScrollView>
  ) : (
    <View style={[styles.scroll, styles.fill, top, { paddingHorizontal: gutter }]}>{body}</View>
  );
  // The keyboard pushes the pinned actions up with it (device test 12 Dec: recall's Show answer and Check answer sat
  // under the keyboard on Android). The web needs nothing: the browser resizes the page.
  const main = (
    <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'web' ? undefined : 'padding'} enabled={Platform.OS !== 'web'}>
      {header}
      {/* Always the same tree, so an overlay coming and going never remounts the content under it. */}
      <View style={styles.fill}>
        {scroller}
        {overlay ? <View pointerEvents="box-none" style={[styles.overlay, { bottom: overlayClear > 0 ? overlayClear + SCROLL_PAD : 0 }]}>{overlay}</View> : null}
      </View>
      {footer && !inlineFooter ? <View style={[column, styles.footer]}>{footer}</View> : null}
    </KeyboardAvoidingView>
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
  column: { flexGrow: 1 },
  card: {
    flexGrow: 0,
    backgroundColor: color.surface,
    borderColor: color.border,
    borderWidth: 1,
    borderRadius: 20,
    padding: 32,
  },
  // A card that does not scroll as a whole stays inside the window: the screen scrolls a part of it, and its inline
  // footer stays in view (Plan with Rx's questions at 1194 x 834).
  cardFit: { flexShrink: 1, minHeight: 0 },
  footer: { paddingBottom: 16, paddingTop: 8 },
  inlineFooter: { marginTop: 32 },
  followingFooter: { marginTop: 24 },
});
