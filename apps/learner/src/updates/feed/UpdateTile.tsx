import type { UpdateCard } from '@skillrx/contracts';
import { color, font, radius, type, updateType } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SceneView } from '../drawing/SceneView';
import { cardMeta, correctedSaid, kickerOf } from '../words';
import { CorrectedPill } from './CorrectedPill';
import { MediaPill } from './MediaPill';

/** One update on Today's row (boards Main, TodayWeb). */
export function UpdateTile({ update: u, width, onOpen }: { update: UpdateCard; width: number; onOpen: () => void }) {
  const inner = width - 2;
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={`${correctedSaid(u)}${kickerOf(u)}. ${u.title}. ${cardMeta(u)}`} onPress={onOpen} style={({ pressed }) => [styles.card, { width }, pressed && styles.pressed]}>
      <SceneView scene={u.hero} width={inner} height={Math.round(width * 0.46)} quiet>
        <MediaPill media={u.media} />
      </SceneView>
      <View style={styles.words}>
        {u.correctedSinceRead ? <CorrectedPill /> : null}
        <Text style={[styles.small, styles.kicker, u.india && styles.india]}>{kickerOf(u)}</Text>
        <Text numberOfLines={3} style={styles.title}>
          {u.title}
        </Text>
        <Text style={styles.small}>{cardMeta(u)}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: color.surface, borderColor: color.line, borderWidth: 1, borderRadius: radius.card, overflow: 'hidden' },
  pressed: { opacity: 0.85 },
  words: { gap: 3, paddingHorizontal: 14, paddingTop: 11, paddingBottom: 13 },
  small: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  kicker: { fontFamily: font.uiSemibold, color: color.tealText },
  india: { color: color.india },
  // Three lines are held whatever the title's length, so the cards of a row stand level.
  title: { minHeight: updateType.tile.line * 3, fontFamily: font.uiSemibold, fontSize: updateType.tile.size, lineHeight: updateType.tile.line, color: color.ink },
});
