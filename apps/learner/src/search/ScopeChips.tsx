import { color, font, radius, space, type } from '@skillrx/tokens';
import { spaceKey } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SearchRxKeys } from '../reader/rx/search';
import { SCOPE_LABEL, SEARCH_SCOPES, type SearchPick } from './model';

const Key = ({ k }: { k: string }) => <Text style={styles.key}>{k}</Text>;

/**
 * All · Notes · Questions · Saved (boards SearchStartPhone, SearchResults*): one is picked, drawn dark. `hints`: the
 * web's key line at the row's right end, "↑ ↓ move · Enter open · Esc back" (design pass reading 5), or Ask Rx's own.
 */
export function ScopeChips({ scope, onPick, hints = null }: { scope: SearchPick; onPick: (s: SearchPick) => void; hints?: 'results' | 'rx' | null }) {
  return (
    <View style={styles.line}>
      <View accessibilityRole="radiogroup" accessibilityLabel="Search in" style={styles.row}>
      {SEARCH_SCOPES.map((s) => {
        const on = s === scope;
        const press = () => onPick(s);
        return (
          <Pressable
            key={s}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            aria-checked={on}
            onPress={press}
            {...spaceKey(press)}
            style={({ pressed }) => [styles.chip, on && styles.on, pressed && styles.pressed]}
          >
            <Text style={[styles.text, on && styles.onText]}>{SCOPE_LABEL[s]}</Text>
          </Pressable>
        );
      })}
      </View>
      {hints === 'rx' ? (
        // While Rx is beside the results: "Enter send · Esc close Ask Rx" in the same place (design P2, rule 21).
        <SearchRxKeys />
      ) : hints ? (
        <View style={styles.hints} aria-hidden>
          <Key k="↑" />
          <Key k="↓" />
          <Text style={styles.hint}>move ·</Text>
          <Key k="Enter" />
          <Text style={styles.hint}>open ·</Text>
          <Key k="Esc" />
          <Text style={styles.hint}>back</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.lg, flexWrap: 'wrap' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  hints: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  hint: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, color: color.textSecondary },
  key: { minWidth: 22, paddingHorizontal: 5, borderWidth: 1, borderColor: color.border, borderRadius: radius.xs, textAlign: 'center', fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, color: color.textSecondary },
  chip: { minHeight: 44, justifyContent: 'center', paddingHorizontal: space.lg, borderRadius: radius.pill, borderWidth: 1, borderColor: color.border, backgroundColor: color.surface },
  on: { backgroundColor: color.ink, borderColor: color.ink },
  pressed: { opacity: 0.7 },
  text: { fontFamily: font.ui, fontSize: type.label.size, color: color.ink },
  onText: { color: color.surface },
});
