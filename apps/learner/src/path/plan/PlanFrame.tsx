import { color, font, space, type } from '@skillrx/tokens';
import { CloseButton, RxMark, Screen, useLayout } from '@skillrx/ui';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

interface Props {
  /** "Plan with Rx" over the questions; the preview has its own title instead. */
  title: string;
  /** The questions show the Rx mark beside the title; the preview does not. */
  mark: boolean;
  /** 1 to 3 while a question is asked; null on the preview. */
  step: number | null;
  onClose: () => void;
  footer: ReactNode;
  overlay?: ReactNode;
  /** Rx's line on the answer: under the question, and on a tablet and the web outside the part that scrolls. */
  below?: ReactNode;
  children: ReactNode;
}

/**
 * The frame of Plan with Rx (boards PlanAsk*, PlanPreviewPhone): a top bar with the Rx mark, the title and ✕; the three
 * steps as dots (the current one long); the question; and its two buttons at the foot. One frame at every size: a
 * phone edge to edge, a tablet and the web the form's centred card.
 */
export function PlanFrame({ title, mark, step, onClose, footer, overlay, below, children }: Props) {
  // A phone scrolls the page over its pinned buttons. On a tablet and the web the card stays inside the window and only
  // the part between the bar and the buttons scrolls, so Cancel and Next are always in view (design pass, 14 Dec).
  const fits = useLayout('form').layoutClass !== 'phone';
  const body = fits ? (
    <>
      <ScrollView style={styles.part} contentContainerStyle={styles.partInner} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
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
      {step ? (
        <View style={styles.dots} accessibilityRole="progressbar" accessibilityLabel={`Question ${step} of 3`}>
          {[1, 2, 3].map((n) => (
            <View key={n} style={[styles.dot, n === step && styles.dotOn, n < step && styles.dotDone]} />
          ))}
        </View>
      ) : null}
      {body}
    </Screen>
  );
}

const styles = StyleSheet.create({
  // ✕ sits in the bar's top right corner (the one CloseButton is placed absolutely), so the title stops short of it.
  bar: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 56, paddingRight: 52, marginBottom: space.md },
  title: { flex: 1, fontFamily: font.heading, fontSize: type.lead.size, lineHeight: type.lead.line, color: color.ink },
  big: { fontSize: type.title.size, lineHeight: type.title.line },
  part: { flexShrink: 1, minHeight: 0, marginHorizontal: -4 },
  partInner: { paddingHorizontal: 4 },
  below: { marginTop: space.lg },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginBottom: space.lg },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: color.control },
  dotOn: { width: 22, backgroundColor: color.teal },
  dotDone: { backgroundColor: color.teal },
});
