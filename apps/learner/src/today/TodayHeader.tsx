import type { Today } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import type { LayoutClass } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { countdown, examPhrase, greeting } from './labels';
import { StageChip } from './StageChip';
import { TabHead } from '../nav/TabHead';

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
  const chip = segment ? <StageChip segment={segment} onPress={onSwitch} /> : null;

  // Tablet and web: the same words as the phone ("520 days to your exit exam, May 2028"), on one line, in the head
  // every tab shares. No date line on any size (round 2, A39).
  if (layoutClass !== 'phone')
    return (
      <TabHead end={chip}>
        <Text style={[styles.hello, styles.helloWide]}>{hello}</Text>
        <View style={styles.inline}>
          <Countdown days={today.exam.daysLeft} />
          <Text style={styles.toTablet}>{`to ${examPhrase(today.exam)}${pace ? ' ·' : ''}`}</Text>
          {pace ? <Text style={[styles.paceTablet, !today.onPace && styles.paceQuiet]}>{pace}</Text> : null}
        </View>
      </TabHead>
    );

  return (
    <View>
      <View style={styles.helloRow}>
        <Text style={[styles.hello, styles.fill]}>{hello}</Text>
        {chip}
      </View>
      <View style={styles.count}>
        <View style={styles.inline}>
          <Countdown days={today.exam.daysLeft} />
          {pace ? <Text style={[styles.pace, !today.onPace && styles.paceQuiet]}>{pace}</Text> : null}
        </View>
        <Text style={styles.to}>{`to ${examPhrase(today.exam)}`}</Text>
      </View>
    </View>
  );
}

/**
 * "512 days": the number in Inter with digits of one width, the word in the display face (premium pass SH1), so the
 * count never changes width as it falls and never reads as a logo. Exam day is words alone.
 */
function Countdown({ days }: { days: number }) {
  const words = countdown(days);
  const n = /^(\d+) (.+)$/.exec(words);
  if (!n) return <Text accessibilityRole="header" style={styles.big}>{words}</Text>;
  return (
    <Text accessibilityRole="header" style={styles.big}>
      <Text style={styles.bigNumber}>{n[1]}</Text>
      {` ${n[2]}`}
    </Text>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  helloRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: space.xs },
  hello: { fontFamily: font.ui, fontSize: type.label.size, color: color.textSecondary },
  count: { paddingHorizontal: space.xs, paddingTop: 10, paddingBottom: space.lg, gap: 2 },
  inline: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', gap: space.sm },
  big: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.display.line, color: color.ink },
  bigNumber: { fontFamily: font.uiSemibold, fontSize: type.display.size, letterSpacing: -0.6, fontVariant: ['tabular-nums'] },
  pace: { fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.teal },
  paceQuiet: { color: color.muted },
  to: { fontFamily: font.ui, fontSize: type.label.size, color: color.muted },
  // The wide head's two lines have set heights, so the head is as tall in the apps as on the web (`TabHead`).
  helloWide: { lineHeight: type.label.line },
  toTablet: { fontFamily: font.ui, fontSize: type.label.size, color: color.muted },
  paceTablet: { fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.teal },
});
