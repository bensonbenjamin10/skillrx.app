import type { UpdateCard } from '@skillrx/contracts';
import { color, font, radius, type, updateType } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SceneView } from '../drawing/SceneView';
import { cardMeta, correctedSaid, kickerOf } from '../words';
import { CorrectedPill } from './CorrectedPill';
import { MediaPill } from './MediaPill';

/** The picture's height over the words on a phone, on a tablet's first card, and its box beside the words. */
const PICTURE = { phone: 196, first: 320, side: { width: 280, height: 212 } } as const;

/** One update on See all (boards FeedPhone, FeedUpright). On a tablet the first is large and the others lie on their side. */
export function StoryCard({ update: u, width, shape, onOpen }: { update: UpdateCard; width: number; shape: 'phone' | 'first' | 'side'; onOpen: () => void }) {
  const side = shape === 'side';
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={`${correctedSaid(u)}${kickerOf(u)}. ${u.title}. ${u.summary} ${cardMeta(u)}`} onPress={onOpen} style={({ pressed }) => [styles.card, side && styles.row, pressed && styles.pressed]}>
      <SceneView scene={u.hero} width={side ? PICTURE.side.width : width - 2} height={side ? PICTURE.side.height : PICTURE[shape === 'first' ? 'first' : 'phone']} quiet>
        <MediaPill media={u.media} />
      </SceneView>
      <View style={[styles.words, side && styles.beside]}>
        {u.correctedSinceRead ? <CorrectedPill /> : null}
        <Text style={[styles.kicker, u.india && styles.india]}>{kickerOf(u)}</Text>
        <Text style={styles.title}>{u.title}</Text>
        <Text numberOfLines={side ? 3 : undefined} style={styles.summary}>
          {u.summary}
        </Text>
        <Text style={styles.meta}>{cardMeta(u)}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: color.surface, borderColor: color.line, borderWidth: 1, borderRadius: radius.xl, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center' },
  pressed: { opacity: 0.85 },
  words: { gap: 5, paddingHorizontal: 18, paddingTop: 14, paddingBottom: 16 },
  beside: { flex: 1, minWidth: 0 },
  kicker: { fontFamily: font.uiSemibold, fontSize: updateType.meta.size, lineHeight: 18, color: color.tealText },
  india: { color: color.india },
  title: { fontFamily: font.heading, fontSize: updateType.story.size, lineHeight: updateType.story.line, color: color.ink },
  summary: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: 22, color: color.textSecondary },
  meta: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
});
