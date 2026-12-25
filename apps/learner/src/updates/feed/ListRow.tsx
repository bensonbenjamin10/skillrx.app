import type { UpdateCard } from '@skillrx/contracts';
import { color, font, radius, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SceneView } from '../drawing/SceneView';
import { dayWords, correctedSaid, kickerOf } from '../words';
import { CorrectedPill } from './CorrectedPill';

/** One update in the list beside the open one (board UpdatesWeb). */
export function ListRow({ update: u, open, onOpen }: { update: UpdateCard; open: boolean; onOpen: () => void }) {
  const from = `${u.source.name}, ${dayWords(u.source.publishedOn)}`;
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`${open ? '' : correctedSaid(u)}${kickerOf(u)}. ${u.title}. ${from}`}
      accessibilityState={{ selected: open }}
      aria-current={open ? 'true' : undefined}
      onPress={onOpen}
      style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [styles.row, (pressed || hovered) && styles.lit, open && styles.open]}
    >
      <SceneView scene={u.hero} width={96} height={72} radius={10} quiet />
      <View style={styles.words}>
        {u.correctedSinceRead && !open ? <CorrectedPill /> : null}
        <Text style={[styles.small, styles.kicker, u.india && styles.india]}>{kickerOf(u)}</Text>
        <Text style={styles.title}>{u.title}</Text>
        <Text style={styles.small}>{from}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12, padding: 12, borderRadius: radius.lg },
  lit: { backgroundColor: color.surface },
  open: { backgroundColor: color.tealTint },
  words: { flex: 1, minWidth: 0, gap: 2 },
  small: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  kicker: { fontFamily: font.uiSemibold, color: color.tealText },
  india: { color: color.india },
  title: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: 20, color: color.ink },
});
