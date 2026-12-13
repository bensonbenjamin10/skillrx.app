import type { RxPart } from '@skillrx/contracts';
import { font, radius, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { PlayIcon } from '../blocks/media/video/PlayIcon';
import { clock } from '../blocks/media/video/videoTime';
import { useReaderTheme } from '../theme';
import { span } from './showMe';

type Clip = Extract<RxPart, { type: 'clip' }>;

/**
 * A video part of Rx's answer, beside the note (board Rx2VideoWeb): the note's own player plays it in place, so here
 * it is one row. A tap plays the part in the note (`media.playRange`); once started the row says so, and a tap plays
 * it again. Rx never starts the video itself.
 */
export function RxClipRow({ part, playing, onPlay }: { part: Clip; playing: boolean; onPlay: () => void }) {
  const t = useReaderTheme();
  const what = `${part.chapter?.title ?? part.title} · ${span(part.from, part.to)} of ${clock(part.durationSec)}`;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${playing ? 'Playing in your note. Play again' : 'Play in your note'}: ${what}`}
      onPress={onPlay}
      style={({ pressed }) => [styles.row, { backgroundColor: t.tealTint }, pressed && styles.pressed]}
    >
      <View style={[styles.disc, { backgroundColor: t.surface }]}>
        <PlayIcon size={16} tint={t.ink} />
      </View>
      <View style={styles.words}>
        <Text style={[styles.title, { color: t.tealText }]}>{playing ? 'Playing in your note' : 'Play in your note'}</Text>
        <Text style={[styles.what, { color: t.secondary }]}>{what}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingHorizontal: 12, borderRadius: radius.md },
  pressed: { opacity: 0.7 },
  disc: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  words: { flex: 1, minWidth: 0 },
  title: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: 20 },
  what: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: 17 },
});
