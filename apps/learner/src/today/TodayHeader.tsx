import type { Today } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import type { LayoutClass } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { countdown, examPhrase, greeting, longDate } from './labels';

interface Props {
  today: Today;
  name: string | null;
  segment: string | null;
  layoutClass: LayoutClass;
  /** Opens the switch (spine step 14). */
  onSwitch: () => void;
}

/** The pace word beside the countdown: the server's verdict, said quietly either way (amber means misses only). */
const paceWord = (onPace: boolean | null) => (onPace === null ? null : onPace ? 'on pace' : 'catching up');

/**
 * Today's header (spine step 10): the greeting, the exam countdown and the pace, and the stage the path is planned for.
 * The stage chip ("Resident ▾") opens the switch of stage or goal (R1-10).
 */
export function TodayHeader({ today, name, segment, layoutClass, onSwitch }: Props) {
  const hello = greeting(new Date().getHours(), name);
  const pace = paceWord(today.onPace);
  const chip = segment ? (
    <Pressable accessibilityRole="button" accessibilityLabel={`Switch stage or goal. Planned for: ${segment}`} onPress={onSwitch} style={({ pressed }) => [styles.chip, pressed && styles.pressed]}>
      <Text style={styles.chipText}>{`${segment} ▾`}</Text>
    </Pressable>
  ) : null;

  if (layoutClass === 'desktop')
    return (
      <View style={styles.row}>
        <View style={styles.fill}>
          <Text style={styles.dateLine}>{`${longDate(today.date)} · ${hello}`}</Text>
          <Text accessibilityRole="header" style={styles.h1}>
            {`${today.exam.name} · `}
            <Text style={styles.teal}>{countdown(today.exam.daysLeft)}</Text>
            {today.exam.daysLeft ? ' to go' : ''}
          </Text>
        </View>
        {chip}
      </View>
    );

  if (layoutClass === 'tablet')
    return (
      <View style={styles.row}>
        <View style={styles.fill}>
          <Text style={styles.hello}>{hello}</Text>
          <View style={styles.inline}>
            <Text accessibilityRole="header" style={styles.bigTablet}>{countdown(today.exam.daysLeft)}</Text>
            <Text style={styles.toTablet}>{`to ${examPhrase(today.exam)}${pace ? ' ·' : ''}`}</Text>
            {pace ? <Text style={[styles.paceTablet, !today.onPace && styles.paceQuiet]}>{pace}</Text> : null}
          </View>
        </View>
        {chip}
      </View>
    );

  return (
    <View>
      <View style={styles.helloRow}>
        <Text style={[styles.hello, styles.fill]}>{hello}</Text>
        {chip}
      </View>
      <View style={styles.count}>
        <View style={styles.inline}>
          <Text accessibilityRole="header" style={styles.big}>{countdown(today.exam.daysLeft)}</Text>
          {pace ? <Text style={[styles.pace, !today.onPace && styles.paceQuiet]}>{pace}</Text> : null}
        </View>
        <Text style={styles.to}>{`to ${examPhrase(today.exam)}`}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: space.lg },
  fill: { flex: 1 },
  helloRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: space.xs },
  hello: { fontFamily: font.ui, fontSize: type.label.size, color: color.textSecondary },
  chip: { minHeight: 44, paddingHorizontal: space.md, borderRadius: 22, borderWidth: 1, borderColor: color.control, backgroundColor: color.surface, justifyContent: 'center' },
  pressed: { opacity: 0.8 },
  chipText: { fontFamily: font.ui, fontSize: type.caption.size, color: color.ink },
  count: { paddingHorizontal: space.xs, paddingTop: 10, paddingBottom: space.lg, gap: 2 },
  inline: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', gap: space.sm },
  big: { fontFamily: font.headingBold, fontSize: type.display.size, lineHeight: type.display.line, letterSpacing: -0.5, color: color.ink },
  pace: { fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.teal },
  paceQuiet: { color: color.muted },
  to: { fontFamily: font.ui, fontSize: type.label.size, color: color.muted },
  bigTablet: { fontFamily: font.headingBold, fontSize: type.display.size, letterSpacing: -0.5, color: color.ink },
  toTablet: { fontFamily: font.ui, fontSize: type.label.size, color: color.muted },
  paceTablet: { fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.teal },
  dateLine: { fontFamily: font.ui, fontSize: type.label.size, color: color.muted, marginBottom: space.xs },
  h1: { fontFamily: font.heading, fontSize: type.display.size, letterSpacing: -0.3, color: color.ink },
  teal: { color: color.teal },
});
