import type { Today } from '@skillrx/contracts';
import { color, font, space } from '@skillrx/tokens';
import type { LayoutClass } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { countdown, examPhrase, greeting, longDate } from './labels';

interface Props {
  today: Today;
  name: string | null;
  segment: string | null;
  layoutClass: LayoutClass;
}

/** The pace word beside the countdown: the server's verdict, said quietly either way (amber means misses only). */
const paceWord = (onPace: boolean | null) => (onPace === null ? null : onPace ? 'on pace' : 'catching up');

/**
 * Today's header (spine step 10): the greeting, the exam countdown and the pace, and the stage the path is planned for.
 * The stage chip becomes the switch (R1-10); until then it only names the stage.
 */
export function TodayHeader({ today, name, segment, layoutClass }: Props) {
  const hello = greeting(new Date().getHours(), name);
  const pace = paceWord(today.onPace);
  const chip = segment ? (
    <View style={styles.chip} accessibilityLabel={`Planned for: ${segment}`}>
      <Text style={styles.chipText}>{segment}</Text>
    </View>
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
  hello: { fontFamily: font.ui, fontSize: 15, color: color.textSecondary },
  chip: { minHeight: 44, paddingHorizontal: space.md, borderRadius: 22, borderWidth: 1, borderColor: color.control, backgroundColor: color.surface, justifyContent: 'center' },
  chipText: { fontFamily: font.ui, fontSize: 13, color: color.ink },
  count: { paddingHorizontal: space.xs, paddingTop: 10, paddingBottom: space.lg, gap: 2 },
  inline: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', gap: space.sm },
  big: { fontFamily: font.headingBold, fontSize: 34, lineHeight: 40, letterSpacing: -0.5, color: color.ink },
  pace: { fontFamily: font.uiSemibold, fontSize: 14, color: color.teal },
  paceQuiet: { color: color.muted },
  to: { fontFamily: font.ui, fontSize: 14, color: color.muted },
  bigTablet: { fontFamily: font.headingBold, fontSize: 38, letterSpacing: -0.5, color: color.ink },
  toTablet: { fontFamily: font.ui, fontSize: 15, color: color.muted },
  paceTablet: { fontFamily: font.uiSemibold, fontSize: 15, color: color.teal },
  dateLine: { fontFamily: font.ui, fontSize: 14, color: color.muted, marginBottom: space.xs },
  h1: { fontFamily: font.heading, fontSize: 30, letterSpacing: -0.3, color: color.ink },
  teal: { color: color.teal },
});
