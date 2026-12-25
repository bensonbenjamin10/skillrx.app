import type { SegmentId } from '@skillrx/contracts';
import { color, font, openNotes, radius, space, type } from '@skillrx/tokens';
import { radioKeys } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { StageIcon } from './StageIcon';

interface Props {
  segments: ReadonlyArray<{ id: SegmentId; title: string; subtitle: string }>;
  value: SegmentId | null;
  onChange: (id: SegmentId) => void;
  /** Four small tiles in a row (Change my goal), not a card each. */
  tiles?: boolean;
}

/** "Where do you stand?": each stage with its picture. The first question, and Change my goal's. */
export function StageCards({ segments, value, onChange, tiles }: Props) {
  return (
    <View style={tiles ? styles.tiles : styles.cards} accessibilityRole="radiogroup" accessibilityLabel="Where do you stand?">
      {segments.map((s, i) => {
        const on = value === s.id;
        return (
          <Pressable
            key={s.id}
            accessibilityRole="radio"
            accessibilityState={{ selected: on, checked: on }}
            aria-checked={on}
            accessibilityLabel={`${s.title}. ${s.subtitle}`}
            onPress={() => onChange(s.id)}
            {...radioKeys(() => onChange(s.id), on || (value === null && i === 0))}
            style={({ pressed }) => [styles.card, tiles && styles.tile, on && styles.on, pressed && styles.pressed]}
          >
            <View style={styles.icon}><StageIcon stage={s.id} /></View>
            {tiles ? (
              <Text style={styles.small}>{s.title}</Text>
            ) : (
              <View style={styles.text}>
                <Text style={styles.title}>{s.title}</Text>
                <Text style={styles.sub}>{s.subtitle}</Text>
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  cards: { marginTop: space.md, gap: 9 },
  tiles: { flexDirection: 'row', gap: space.sm },
  card: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: 7, borderRadius: radius.lg, borderWidth: 1.5, borderColor: color.line, backgroundColor: color.surface },
  tile: { flex: 1, flexDirection: 'column', gap: 6, paddingVertical: space.sm, paddingHorizontal: 2 },
  on: { borderColor: color.teal, backgroundColor: color.tealTint, boxShadow: `inset 0px 0px 0px 1px ${color.teal}` },
  pressed: { transform: [{ scale: 0.98 }] },
  icon: { width: 56, height: 56, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: openNotes.tileDeep },
  text: { flex: 1, gap: 1 },
  title: { fontFamily: font.uiSemibold, fontSize: type.lead.size, lineHeight: type.lead.line, color: color.ink },
  sub: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  small: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.ink, textAlign: 'center' },
});
