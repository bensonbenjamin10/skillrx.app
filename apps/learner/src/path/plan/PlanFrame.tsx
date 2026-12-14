import { color, font, space, type } from '@skillrx/tokens';
import { CloseButton, RxMark, Screen, useLayout } from '@skillrx/ui';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { FadingPart } from './FadingPart';
import { usePlanPlace } from './inPanel';

interface Props {
  /** "Plan with Rx" over the questions; the preview has its own title instead. */
  title: string;
  /** The questions show the Rx mark beside the title; the preview does not. */
  mark: boolean;
  /** 1 to 3 while a question is asked; null on the preview. */
  step: number | null;
  onClose: () => void;
  footer?: ReactNode;
  overlay?: ReactNode;
  /** Rx's line on the answer: under the question, and on a tablet and the web outside the part that scrolls. */
  below?: ReactNode;
  children: ReactNode;
}

/** The three steps as dots, the current one long. */
function Dots({ step }: { step: number }) {
  return (
    <View style={styles.dots} accessibilityRole="progressbar" accessibilityLabel={`Question ${step} of 3`}>
      {[1, 2, 3].map((n) => (
        <View key={n} style={[styles.dot, n === step && styles.dotOn, n < step && styles.dotDone]} />
      ))}
    </View>
  );
}

/**
 * The frame of Plan with Rx (boards PlanAsk*, PlanPreviewPhone): a top bar with the Rx mark, the title and ✕; the three
 * steps as dots (the current one long); the question; and its two buttons at the foot. One frame at every size: a
 * phone edge to edge (its own screen); beside the Path (a landscape tablet, a wide browser) the panel's own head and
 * foot, the question or the preview between them (boards PlanTablet, PlanWeb); over the Path (an upright tablet, a
 * narrow browser) the same bar, dots and buttons inside the 640 sheet (board PlanPortrait).
 */
export function PlanFrame({ title, mark, step, onClose, footer, overlay, below, children }: Props) {
  // A phone scrolls the page over its pinned buttons. On a tablet and the web the card stays inside the window and only
  // the part between the bar and the buttons scrolls, so Cancel and Next are always in view (design pass, 14 Dec).
  const fits = useLayout('form').layoutClass !== 'phone';
  const place = usePlanPlace();
  // Over the dimmed Path on an upright tablet (board PlanPortrait): the screen's bar, question or preview and buttons,
  // in the sheet's 640 card; only the part between the bar and the buttons scrolls.
  if (place === 'sheet')
    return (
      <View style={styles.sheet}>
        <View style={styles.bar}>
          {mark ? <RxMark size={28} /> : null}
          <Text accessibilityRole="header" aria-level={1} style={[styles.title, !mark && styles.big]}>
            {title}
          </Text>
          <CloseButton onPress={onClose} accessibilityLabel="Close Plan with Rx" inset={6} />
        </View>
        {/* On the questions a hairline runs under the head, edge to edge of the card (board PlanPortrait). */}
        {mark ? <View style={styles.sheetRule} /> : null}
        {step ? <Dots step={step} /> : null}
        <FadingPart>{children}</FadingPart>
        {/* One height from opening to Apply (board PlanSayPortrait, design F1): the foot stays where her hand is. */}
        <View style={styles.grow} />
        {below ? <View style={styles.below}>{below}</View> : null}
        {footer ? <View style={styles.sheetFoot}>{footer}</View> : null}
        {overlay}
      </View>
    );
  if (place === 'panel')
    return (
      <View style={styles.panel}>
        <View style={styles.panelHead}>
          <RxMark size={28} />
          <Text accessibilityRole="header" aria-level={2} style={styles.title}>
            Plan with Rx
          </Text>
          <CloseButton onPress={onClose} accessibilityLabel="Close Plan with Rx" inset={6} />
        </View>
        <View style={styles.panelBody}>
          {step ? <Dots step={step} /> : null}
          {mark ? null : (
            <Text accessibilityRole="header" aria-level={3} style={styles.panelTitle}>
              {title}
            </Text>
          )}
          <FadingPart>{children}</FadingPart>
          {below ? <View style={styles.below}>{below}</View> : null}
        </View>
        {footer ? <View style={styles.panelFoot}>{footer}</View> : null}
        {overlay}
      </View>
    );
  const body = fits ? (
    <>
      <FadingPart>{children}</FadingPart>
      {below ? <View style={styles.below}>{below}</View> : null}
    </>
  ) : (
    <>
      {children}
      {below ? <View style={styles.below}>{below}</View> : null}
    </>
  );
  return (
    <Screen kind="form" card footer={footer} overlay={overlay} scroll={!fits}>
      <View style={styles.bar}>
        {mark ? <RxMark size={28} /> : null}
        <Text accessibilityRole="header" aria-level={1} style={[styles.title, !mark && styles.big]}>{title}</Text>
        <CloseButton onPress={onClose} accessibilityLabel="Close Plan with Rx" inset={6} />
      </View>
      {step ? <Dots step={step} /> : null}
      {body}
    </Screen>
  );
}

const styles = StyleSheet.create({
  // ✕ sits in the bar's top right corner (the one CloseButton is placed absolutely), so the title stops short of it.
  bar: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 56, paddingRight: 52, marginBottom: space.md },
  title: { flex: 1, fontFamily: font.heading, fontSize: type.lead.size, lineHeight: type.lead.line, color: color.ink },
  big: { fontSize: type.title.size, lineHeight: type.title.line },
  below: { marginTop: space.lg },
  panel: { flex: 1 },
  // The board's 760, or less where the window gives the card less (the sheet's card caps its own height).
  sheet: { height: 760, flexShrink: 1, minHeight: 0 },
  grow: { flexGrow: 1 },
  sheetFoot: { marginTop: space.xl },
  // The sheet's gutter on tablet and web (sheetLayoutFor), so the rule meets the card's edges.
  sheetRule: { height: StyleSheet.hairlineWidth, marginHorizontal: -space.xxxl, marginTop: -space.xs, marginBottom: space.lg, backgroundColor: color.border },
  // The board's head: the mark and the name, ✕ in the corner (placed absolutely by CloseButton), a rule under it.
  panelHead: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 64, paddingLeft: space.xl, paddingRight: 52, borderBottomWidth: 1, borderBottomColor: color.border },
  panelBody: { flex: 1, minHeight: 0, paddingHorizontal: space.xl, paddingTop: space.lg, paddingBottom: space.md },
  panelTitle: { marginBottom: space.md, fontFamily: font.heading, fontSize: type.lead.size, lineHeight: type.lead.line, color: color.ink },
  panelFoot: { paddingHorizontal: space.xl, paddingTop: space.md, paddingBottom: space.xl, borderTopWidth: 1, borderTopColor: color.border },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginBottom: space.lg },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: color.control },
  dotOn: { width: 22, backgroundColor: color.teal },
  dotDone: { backgroundColor: color.teal },
});
