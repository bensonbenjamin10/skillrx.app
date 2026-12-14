import { color, font, radius, space, type } from '@skillrx/tokens';
import { spaceKey } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SCOPE_LABEL, SEARCH_SCOPES, type SearchPick } from './model';

/** All · Notes · Questions · Saved (boards SearchStartPhone, SearchResults*): one is picked, drawn dark. */
export function ScopeChips({ scope, onPick }: { scope: SearchPick; onPick: (s: SearchPick) => void }) {
  return (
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
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  chip: { minHeight: 44, justifyContent: 'center', paddingHorizontal: space.lg, borderRadius: radius.pill, borderWidth: 1, borderColor: color.border, backgroundColor: color.surface },
  on: { backgroundColor: color.ink, borderColor: color.ink },
  pressed: { opacity: 0.7 },
  text: { fontFamily: font.ui, fontSize: type.label.size, color: color.ink },
  onText: { color: color.surface },
});
