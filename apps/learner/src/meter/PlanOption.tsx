import type { Plan } from '@skillrx/contracts';
import { color, font, radius, type } from '@skillrx/tokens';
import { spaceKey } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { rupees } from './model';

/**
 * One plan (boards "Limit", "Plans, web"): a row on phones, a card side by side on tablet and web. The chosen one has
 * the teal outline; the recommended one carries "Best value".
 */
export function PlanOption({ plan, chosen, wide, onChoose }: { plan: Plan; chosen: boolean; wide: boolean; onChoose: () => void }) {
  const unit = plan.period === 'year' ? '/yr' : '/mo';
  // One framing of the yearly price on every size: what it comes to a month, and that it is billed once a year.
  const detail = plan.period === 'year' ? `${rupees(plan.perMonthInr)} a month, billed yearly` : plan.note;
  const label = `${plan.name}, ${rupees(plan.priceInr)} a ${plan.period}. ${detail}`;
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: chosen }}
      aria-checked={chosen}
      accessibilityLabel={label}
      onPress={onChoose}
      {...spaceKey(onChoose)}
      style={[styles.card, wide ? styles.wide : styles.row, chosen ? styles.on : styles.off]}
    >
      {plan.recommended ? (
        <View style={[styles.badge, wide ? styles.badgeWide : styles.badgeRow]}>
          <Text style={styles.badgeText}>{plan.note}</Text>
        </View>
      ) : null}
      {wide ? (
        <>
          <Text style={styles.name}>{plan.name}</Text>
          <Text style={styles.big}>
            {rupees(plan.priceInr)}
            <Text style={styles.unit}> {unit}</Text>
          </Text>
          <Text style={styles.detail}>{detail}</Text>
        </>
      ) : (
        <>
          <View style={styles.flex}>
            <Text style={styles.name}>{plan.name}</Text>
            <Text style={styles.detail}>{detail}</Text>
          </View>
          <Text style={styles.name}>{`${rupees(plan.priceInr)}${unit}`}</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, position: 'relative' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  wide: { flex: 1, padding: 18, gap: 4, borderRadius: 16 },
  on: { borderWidth: 2, borderColor: color.teal, backgroundColor: color.tealTint },
  off: { borderWidth: 1, borderColor: color.border, backgroundColor: color.surface },
  badge: { position: 'absolute', paddingVertical: 2, paddingHorizontal: 8, borderRadius: 8, backgroundColor: color.teal },
  badgeRow: { top: -10, left: 14 },
  badgeWide: { top: -11, left: 16 },
  badgeText: { fontFamily: font.uiSemibold, fontSize: type.small.size, color: color.onAccent },
  flex: { flex: 1, gap: 2 },
  name: { fontFamily: font.uiSemibold, fontSize: type.body.size, color: color.ink },
  big: { fontFamily: font.headingBold, fontSize: type.display.size, color: color.ink },
  unit: { fontFamily: font.uiMedium, fontSize: type.label.size, color: color.muted },
  detail: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
});
