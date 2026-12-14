import type { Plan } from '@skillrx/contracts';
import { color, font, radius, type } from '@skillrx/tokens';
import { spaceKey } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { planDetail, type PlanFigures } from '../checkout/storeWords';

/**
 * One plan (boards "Limit", "Plans, web", "Store purchase"): a row on phones, a card side by side on tablet and web. The
 * chosen one has the teal outline; the recommended one carries "Best value". Name and badge are the server's; the
 * figures are the store's in the apps and the server's on the web (R1-160, rule 1). `figures` null: the price is still
 * coming from the store, drawn as bones while the plan itself is already there (rule 2).
 */
export function PlanOption({ plan, figures, chosen, wide, onChoose }: { plan: Plan; figures: PlanFigures | null; chosen: boolean; wide: boolean; onChoose: () => void }) {
  const unit = plan.period === 'year' ? '/yr' : '/mo';
  // One framing of the yearly price on every size: what it comes to a month, and that it is billed once a year.
  const detail = figures ? planDetail(plan, figures) : null;
  const label = figures ? `${plan.name}, ${figures.price} a ${plan.period}. ${detail}` : `${plan.name}, price loading`;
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
          {figures ? (
            <>
              <Text style={styles.big}>
                {figures.price}
                <Text style={styles.unit}> {unit}</Text>
              </Text>
              <Text style={styles.detail}>{detail}</Text>
            </>
          ) : (
            <>
              <View style={[styles.bone, styles.boneBig]} />
              <View style={[styles.bone, styles.boneLine]} />
            </>
          )}
        </>
      ) : (
        <>
          <View style={styles.flex}>
            <Text style={styles.name}>{plan.name}</Text>
            {figures ? <Text style={styles.detail}>{detail}</Text> : <View style={[styles.bone, styles.boneLine]} />}
          </View>
          {figures ? <Text style={styles.name}>{`${figures.price}${unit}`}</Text> : <View style={[styles.bone, styles.bonePrice]} />}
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
  bone: { borderRadius: radius.xs, backgroundColor: color.skeleton },
  boneBig: { width: 120, height: 30, marginVertical: 4 },
  boneLine: { width: 170, maxWidth: '100%', height: 12, marginTop: 5 },
  bonePrice: { width: 74, height: 16 },
  detail: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
});
