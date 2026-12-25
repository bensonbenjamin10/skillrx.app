import type { KeptIn } from '@skillrx/contracts';
import { color, font, numerals, space, type } from '@skillrx/tokens';
import { RowChevron } from '@skillrx/ui';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { PickerPanel } from '../../pickers/PickerPanel';
import { FIND_FROM, matches } from '../../pickers/shelves';

export type KeptKind = 'marks' | 'wrong';
export const KEPT_WORDS = {
  marks: { title: 'My marks', none: 'Nothing marked yet. Highlight a line or write beside it as you read, and it shows here.', unit: ['mark', 'marks'] },
  wrong: { title: 'Got wrong', none: 'Nothing to put right. A question you miss in a note shows here until you get it right.', unit: ['question', 'questions'] },
} as const satisfies Record<KeptKind, object>;

/** The notes that hold her marks, or the questions she got wrong, the fullest first. A row opens the note. */
export function KeptNotes({ kind, kept, onNote, onClose }: { kind: KeptKind; kept: KeptIn; onNote: (slug: string) => void; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const w = KEPT_WORDS[kind];
  const found = kept.notes.filter((n) => matches(query, n.title));
  const none = kept.notes.length ? `No note called “${query.trim()}”. Try a shorter word.` : w.none;
  return (
    <PickerPanel backHeld title={w.title} onClose={onClose} find={kept.notes.length > FIND_FROM ? { hint: 'Search these notes', value: query, onChange: setQuery } : undefined}>
      {found.length ? (
        found.map((n, i) => {
          const count = `${n.count} ${w.unit[n.count === 1 ? 0 : 1]}`;
          return (
            <Pressable key={n.slug} accessibilityRole="button" accessibilityLabel={`${n.title}, ${count}`} onPress={() => onNote(n.slug)} style={({ pressed }) => [styles.row, i > 0 && styles.line, pressed && styles.pressed]}>
              <Text style={styles.name}>{n.title}</Text>
              <Text style={styles.count}>{count}</Text>
              <RowChevron />
            </Pressable>
          );
        })
      ) : (
        <View accessibilityLiveRegion="polite"><Text style={styles.none}>{none}</Text></View>
      )}
    </PickerPanel>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm },
  line: { borderTopWidth: 1, borderTopColor: color.line },
  pressed: { opacity: 0.7 },
  name: { flex: 1, fontFamily: font.uiMedium, fontSize: type.body.size, lineHeight: type.body.line, color: color.ink },
  count: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted, ...numerals },
  none: { paddingVertical: space.xxl, fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line, color: color.textSecondary },
});
