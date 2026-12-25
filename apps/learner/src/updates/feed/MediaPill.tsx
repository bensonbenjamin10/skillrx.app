import type { UpdateCard } from '@skillrx/contracts';
import { font, onDrawing, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { Icon } from '../Icon';
import { MEDIA_WORDS } from '../words';

/** "Video" or "Animation" on a card's picture. Nothing where nothing moves. */
export function MediaPill({ media }: { media: UpdateCard['media'] }) {
  if (!media) return null;
  return (
    <View pointerEvents="none" style={styles.pill}>
      <Icon name="play" size={14} tint={onDrawing.words} filled />
      <Text style={styles.text}>{MEDIA_WORDS[media]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { position: 'absolute', right: 10, top: 10, height: 26, flexDirection: 'row', alignItems: 'center', gap: 4, paddingLeft: 7, paddingRight: 10, borderRadius: 13, backgroundColor: onDrawing.pill },
  text: { fontFamily: font.uiMedium, fontSize: type.caption.size, lineHeight: type.caption.line, color: onDrawing.words },
});
