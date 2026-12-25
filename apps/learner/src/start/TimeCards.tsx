import { formatMonthYear, type DailyMinutes, type PublicFinishAt } from '@skillrx/contracts';
import { color, font, numerals, openNotes, radius, space, type } from '@skillrx/tokens';
import { radioKeys, useOpenLayout } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

/** The hour's share a daily time takes, as a slice from twelve o'clock. */
function slice(minutes: number): string {
  const a = (minutes / 60) * Math.PI * 2;
  return `M16 16V2A14 14 0 ${minutes > 30 ? 1 : 0} 1 ${(16 + 14 * Math.sin(a)).toFixed(2)} ${(16 - 14 * Math.cos(a)).toFixed(2)}Z`;
}

interface Props {
  options: readonly DailyMinutes[];
  value: DailyMinutes;
  /** Where each time finishes, the server's; empty while nothing is published. */
  finishes: readonly PublicFinishAt[];
  stale: boolean;
  onChange: (m: DailyMinutes) => void;
}

/** Time on a usual day: a clock for each daily time, and the month it finishes in (amber after the exam). */
export function TimeCards({ options, value, finishes, stale, onChange }: Props) {
  const { roomy } = useOpenLayout();
  const face = roomy ? 72 : 54;
  return (
    <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel="Time on a usual day">
      {options.map((m) => {
        const on = value === m;
        const f = finishes.find((x) => x.minutes === m);
        const by = f ? `${f.after ? 'late' : 'done'}\n${formatMonthYear(f.by)}` : '';
        const spoken = f ? `, ${f.after ? 'finishes after your exam, in' : 'finishes in'} ${formatMonthYear(f.by)}` : '';
        return (
          <Pressable
            key={m}
            accessibilityRole="radio"
            accessibilityState={{ selected: on, checked: on }}
            aria-checked={on}
            accessibilityLabel={`${m} min a day${spoken}`}
            onPress={() => onChange(m)}
            {...radioKeys(() => onChange(m), on)}
            style={({ pressed }) => [styles.card, on && styles.on, pressed && styles.pressed]}
          >
            <Svg width={face} height={face} viewBox="0 0 32 32" aria-hidden>
              <Circle cx={16} cy={16} r={14} fill={m === 60 ? (on ? color.ink : openNotes.sand) : color.surface} />
              {m < 60 ? <Path d={slice(m)} fill={on ? color.ink : openNotes.sand} /> : null}
              <Circle cx={16} cy={16} r={14.4} fill="none" stroke={color.ink} strokeWidth={1.1} />
            </Svg>
            <Text style={styles.minutes}>{m} min</Text>
            {by ? <Text style={[styles.by, f?.after && styles.late, stale && styles.stale]}>{by}</Text> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.sm, marginTop: 14 },
  card: { flex: 1, alignItems: 'center', gap: 5, paddingVertical: space.md, paddingHorizontal: 2, borderRadius: radius.lg, borderWidth: 1.5, borderColor: color.line, backgroundColor: color.surface },
  on: { borderColor: color.teal, backgroundColor: color.tealTint, boxShadow: `inset 0px 0px 0px 1px ${color.teal}` },
  pressed: { transform: [{ scale: 0.97 }] },
  minutes: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: type.label.line, color: color.ink, ...numerals },
  by: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted, textAlign: 'center', ...numerals },
  late: { color: color.amberText },
  stale: { opacity: 0.5 },
});
