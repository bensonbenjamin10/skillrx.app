import { spaceKey } from '@skillrx/ui';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';

interface Props {
  title: string;
  subtitle?: string;
  /** The doctor's own pick under it, on its own line ("MD General Medicine · Year 1", round 2 A45). */
  detail?: string | null;
  selected: boolean;
  onPress: () => void;
  disabled?: boolean;
}

/**
 * One answer of a single-choice question, as a card with a radio dot (board "Where you stand"): the same card wherever
 * the question is asked, onboarding and the switch alike (round 3, A3-07).
 */
export function ChoiceCard({ title, subtitle, detail, selected, onPress, disabled }: Props) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected, checked: selected, disabled: !!disabled }}
      accessibilityLabel={[title, subtitle, detail].filter(Boolean).join('. ')}
      aria-checked={selected}
      onPress={onPress}
      {...spaceKey(disabled ? null : onPress)}
      disabled={disabled}
      style={({ pressed }) => [styles.card, selected && styles.on, pressed && styles.pressed]}
    >
      <View style={[styles.dot, selected ? styles.dotOn : styles.dotOff]} />
      <View style={styles.text}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.sub}>{subtitle}</Text> : null}
        {detail ? <Text style={styles.detail}>{detail}</Text> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 64,
    paddingVertical: 10,
    paddingHorizontal: space.lg,
    borderRadius: radius.lg,
    backgroundColor: color.surface,
    borderWidth: 1,
    borderColor: color.line,
  },
  on: { borderWidth: 2, borderColor: color.teal, paddingHorizontal: space.lg - 1, paddingVertical: 9 },
  pressed: { opacity: 0.85 },
  dot: { width: 20, height: 20, borderRadius: 10 },
  dotOn: { borderWidth: 6, borderColor: color.teal },
  dotOff: { borderWidth: 2, borderColor: color.muted },
  text: { flex: 1, gap: 2 },
  title: { fontFamily: font.uiSemibold, fontSize: type.body.size, color: color.ink },
  detail: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.tealText },
  sub: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
});
