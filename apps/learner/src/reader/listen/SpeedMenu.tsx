import { font, radius, space, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../theme';
import { SPEEDS, speedLabel } from './plan';

/**
 * The speed menu over the player (board ListenStates2, "Voice and speed", opens from "1.25×"): one chip per speed,
 * the current one filled. The voice choice above it comes with the teacher's voice (R1-25 P3).
 */
export function SpeedMenu({ rate, onPick }: { rate: number; onPick: (r: number) => void }) {
  const t = useReaderTheme();
  return (
    <View accessibilityRole="menu" accessibilityLabel="Speed" style={[styles.menu, { backgroundColor: t.sheet, borderColor: t.sheetBorder, shadowColor: t.floatShadow }]}>
      <Text style={[styles.kicker, { color: t.muted }]}>Speed</Text>
      <View style={styles.chips}>
        {SPEEDS.map((r) => {
          const on = r === rate;
          return (
            <Pressable
              key={r}
              accessibilityRole="menuitem"
              accessibilityState={{ selected: on }}
              accessibilityLabel={`${r} times`}
              onPress={() => onPick(r)}
              style={[styles.chip, { borderColor: t.control }, on && { backgroundColor: t.float, borderColor: t.float }]}
            >
              <Text style={[styles.chipText, { color: on ? t.onFloat : t.ink }]}>{speedLabel(r)}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  menu: { position: 'absolute', bottom: '100%', left: 0, marginBottom: space.sm, padding: space.lg, gap: space.sm, borderWidth: 1, borderRadius: radius.lg, shadowOpacity: 1, shadowRadius: 20, shadowOffset: { width: 0, height: 6 }, elevation: 10 },
  kicker: { fontFamily: font.uiMedium, fontSize: type.caption.size, lineHeight: type.caption.line },
  chips: { flexDirection: 'row', gap: space.sm },
  chip: { minWidth: 48, height: 44, paddingHorizontal: space.sm, borderWidth: 1, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  chipText: { fontFamily: font.uiMedium, fontSize: type.caption.size, lineHeight: type.caption.line, fontVariant: ['tabular-nums'] },
});
