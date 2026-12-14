import { font, radius, space, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../theme';

const KEYS: readonly (readonly [string, string])[] = [
  ['Space', 'pause'],
  ['← →', '15 s'],
  ['S', 'speed'],
  ['A', 'ask'],
  ['Esc', 'stop'],
];

/**
 * The web's key row under the player (board ListenWeb2; review U8): each key in its outlined cap, then what it does,
 * the pairs parted by a dot. "A ask" goes while Ask cannot (offline). Hidden from screen readers: the buttons say it.
 */
export function KeyHints({ ask }: { ask: boolean }) {
  const t = useReaderTheme();
  const keys = ask ? KEYS : KEYS.filter(([k]) => k !== 'A');
  return (
    <View style={styles.row} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden>
      {keys.map(([k, what], i) => (
        <View key={k} style={styles.pair}>
          <View style={[styles.cap, { borderColor: t.control, backgroundColor: t.surface }]}>
            <Text style={[styles.key, { color: t.ink }]}>{k}</Text>
          </View>
          <Text style={[styles.what, { color: t.muted }]}>{i < keys.length - 1 ? `${what} ·` : what}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.xs, paddingTop: space.sm },
  pair: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  cap: { borderWidth: 1, borderRadius: radius.xs, paddingHorizontal: space.xs + 2, paddingVertical: 1 },
  key: { fontFamily: font.uiMedium, fontSize: type.small.size, lineHeight: type.small.line },
  what: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line },
});
