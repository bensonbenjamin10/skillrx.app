import { space } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { PickerPanel } from './PickerPanel';
import { PickRows } from './PickRows';
import { FIND_FROM, notesLabel, SHELF_NAME, specialtyGroups, type PickSpecialty, type Shelf } from './shelves';

const SHELVES: ReadonlyArray<Shelf | null> = [null, 'medical', 'surgical', 'diagnostic'];

/** Every specialty: search by any name doctors use, three shelves, and the ones with notes ready first. */
export function SpecialtyPicker({ all, value, onPick, onClose }: { all: readonly PickSpecialty[]; value: string | null; onPick: (id: string) => void; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [shelf, setShelf] = useState<Shelf | null>(null);
  const long = all.length > FIND_FROM;
  const groups = specialtyGroups(all, query, shelf).map((g) => ({
    title: g.title,
    items: g.items.map((s) => ({ id: s.id, name: s.name, badge: s.degree, meta: notesLabel(s), soon: s.notes === 0 })),
  }));
  return (
    <PickerPanel
      title="Your specialty"
      onClose={onClose}
      find={long ? { hint: 'Search, such as ortho or OBG', value: query, onChange: setQuery } : undefined}
      chips={
        long ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={styles.rail} contentContainerStyle={styles.chips}>
            {SHELVES.map((s) => <Button key={s ?? 'all'} variant="chip" selected={shelf === s} label={s ? SHELF_NAME[s] : 'All'} onPress={() => setShelf(s)} />)}
          </ScrollView>
        ) : null
      }
    >
      <PickRows
        label="Your specialty"
        groups={groups}
        value={value}
        onPick={onPick}
        none={{ title: query.trim() ? `No specialty called “${query.trim()}”.` : 'None here yet.', body: 'Try a shorter word, or a common name such as ENT or OBG.' }}
      />
    </PickerPanel>
  );
}

const styles = StyleSheet.create({
  rail: { marginTop: space.md, marginHorizontal: -space.xxl, flexGrow: 0 },
  chips: { gap: space.sm, paddingHorizontal: space.xxl },
});
