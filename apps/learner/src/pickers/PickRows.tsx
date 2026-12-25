import { color, font, numerals, radius, space, type } from '@skillrx/tokens';
import { radioKeys } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { PickBadge } from './PickBadge';

export interface PickRow {
  id: string;
  name: string;
  /** "545 notes", "usually held in May" */
  meta: string;
  /** "MD" */
  badge?: string;
  /** Nothing to read there yet: quieter, and still hers to choose. */
  soon?: boolean;
}

interface Props {
  label: string;
  groups: ReadonlyArray<{ title: string; items: PickRow[] }>;
  value: string | null;
  onPick: (id: string) => void;
  /** Said when nothing matches. */
  none: { title: string; body: string };
}

/** A picker's rows in their groups, each group with its count. */
export function PickRows({ label, groups, value, onPick, none }: Props) {
  if (!groups.length)
    return (
      <View style={styles.none} accessibilityLiveRegion="polite">
        <Text style={styles.noneTitle}>{none.title}</Text>
        <Text style={styles.meta}>{none.body}</Text>
      </View>
    );
  // One Tab stop: hers if it is in the list, else the first.
  const stop = groups.some((g) => g.items.some((r) => r.id === value));
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label}>
      {groups.map((g, gi) => (
        <View key={g.title}>
          {g.title ? <Text accessibilityRole="header" aria-level={2} style={styles.group}>{g.title}  <Text style={styles.count}>{g.items.length}</Text></Text> : null}
          {g.items.map((r, i) => {
            const on = r.id === value;
            return (
              <Pressable
                key={r.id}
                accessibilityRole="radio"
                accessibilityState={{ selected: on, checked: on }}
                aria-checked={on}
                accessibilityLabel={[r.badge ? `${r.badge} ${r.name}` : r.name, r.meta].filter(Boolean).join(', ')}
                onPress={() => onPick(r.id)}
                {...radioKeys(() => onPick(r.id), stop ? on : gi === 0 && i === 0)}
                style={({ pressed }) => [styles.row, i > 0 && styles.line, on && styles.on, pressed && styles.pressed]}
              >
                {r.badge ? <PickBadge quiet={r.soon}>{r.badge}</PickBadge> : null}
                <Text style={styles.name}>{r.name}</Text>
                {r.meta ? <Text style={[styles.meta, styles.beside]}>{r.meta}</Text> : null}
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { marginTop: space.lg, marginBottom: space.xs, fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
  count: { fontFamily: font.ui, fontSize: type.caption.size, color: color.muted, ...numerals },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 56, paddingVertical: 6, paddingHorizontal: space.sm },
  line: { borderTopWidth: 1, borderTopColor: color.line },
  on: { backgroundColor: color.tealTint, borderRadius: radius.md, boxShadow: `inset 0px 0px 0px 1.5px ${color.teal}` },
  pressed: { opacity: 0.8 },
  name: { flex: 1, fontFamily: font.uiMedium, fontSize: type.body.size, lineHeight: type.body.line, color: color.ink },
  // A long one ("usually held in February, May, August or November") wraps beside the name, never over it.
  beside: { maxWidth: '58%', textAlign: 'right' },
  meta: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted, ...numerals },
  none: { paddingVertical: space.xxl, gap: space.xs },
  noneTitle: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: type.body.line, color: color.ink },
});
