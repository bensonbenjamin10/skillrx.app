import { color, font, radius, space, type } from '@skillrx/tokens';
import { RowChevron } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { PickBadge } from './PickBadge';
import type { PickSpecialty } from './shelves';

/** The specialty on one line, however many there are: hers and its notes, or the ask. It opens the list. */
export function SpecialtyField({ value, count, onOpen }: { value: PickSpecialty | null; /** How many to choose from. */ count: number; onOpen: () => void }) {
  const title = value?.name ?? 'Choose your specialty';
  const sub = !value ? `${count} to choose from` : value.notes === null ? '' : value.notes === 0 ? 'Notes on the way' : `${value.notes} notes ready`;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={value ? `Specialty: ${value.degree} ${title}. ${sub}` : title}
      accessibilityHint="Opens the list"
      onPress={onOpen}
      style={({ pressed }) => [styles.box, !value && styles.empty, pressed && styles.pressed]}
    >
      <PickBadge>
        {value?.degree ?? (
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" aria-hidden>
            <Path d="M11 4a7 7 0 1 0 .01 0M16 16l4 4" stroke={color.tealText} strokeWidth={1.9} strokeLinecap="round" />
          </Svg>
        )}
      </PickBadge>
      <View style={styles.text}>
        <Text style={styles.title}>{title}</Text>
        {sub ? <Text style={styles.sub}>{sub}</Text> : null}
      </View>
      <RowChevron />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 60, paddingVertical: space.sm, paddingLeft: space.sm, paddingRight: 14, borderRadius: radius.lg, borderWidth: 1.5, borderColor: color.chevron, backgroundColor: color.surface },
  empty: { borderColor: color.teal, boxShadow: `0px 0px 0px 4px ${color.tealTint}` },
  pressed: { opacity: 0.85 },
  text: { flex: 1 },
  title: { fontFamily: font.uiSemibold, fontSize: type.lead.size, lineHeight: type.lead.line, color: color.ink },
  sub: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
});
