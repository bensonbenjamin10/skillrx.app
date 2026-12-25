import { color, font, numerals, space, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { PickerPanel } from '../../pickers/PickerPanel';
import { FIND_FROM } from '../../pickers/shelves';
import { PART_ORDERS, partGroups, type Part, type PartOrder } from './model';
import { PartRow } from './PartRow';

/** Every part of the book and how much of it is read: found by name, and in the order she asks for. */
export function PartsList({ parts, onPart, onClose }: { parts: readonly Part[]; onPart: (p: Part) => void; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [order, setOrder] = useState<PartOrder>('furthest');
  const groups = partGroups(parts, query, order);
  return (
    <PickerPanel
      backHeld
      title="Your progress"
      onClose={onClose}
      find={parts.length > FIND_FROM ? { hint: 'Search the parts', value: query, onChange: setQuery } : undefined}
      chips={
        <ScrollView accessibilityRole="radiogroup" accessibilityLabel="Order" horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={styles.rail} contentContainerStyle={styles.chips}>
          {PART_ORDERS.map((o) => <Button key={o.id} variant="chip" accessibilityRole="radio" selected={order === o.id} label={o.label} onPress={() => setOrder(o.id)} />)}
        </ScrollView>
      }
    >
      {groups.length ? (
        groups.map((g) => (
          <View key={g.title}>
            {g.title ? <Text accessibilityRole="header" aria-level={2} style={styles.group}>{g.title}  <Text style={styles.count}>{g.items.length}</Text></Text> : null}
            {g.items.map((p) => <PartRow key={p.title} part={p} onPress={() => onPart(p)} />)}
          </View>
        ))
      ) : (
        <Text accessibilityLiveRegion="polite" style={styles.none}>{`No part called “${query.trim()}”. Try a shorter word.`}</Text>
      )}
    </PickerPanel>
  );
}

const styles = StyleSheet.create({
  rail: { marginTop: space.md, marginHorizontal: -space.xxl, flexGrow: 0 },
  chips: { gap: space.sm, paddingHorizontal: space.xxl },
  group: { marginTop: space.lg, marginBottom: space.xs, fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
  count: { fontFamily: font.ui, fontSize: type.caption.size, color: color.muted, ...numerals },
  none: { paddingVertical: space.xxl, fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line, color: color.textSecondary },
});
