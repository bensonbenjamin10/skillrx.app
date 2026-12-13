import type { RxPart } from '@skillrx/contracts';
import { font, radius, type } from '@skillrx/tokens';
import { useContext, useSyncExternalStore } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { PlayIcon } from '../blocks/media/video/PlayIcon';
import { noteVideo } from '../blocks/media/video/nowPlaying';
import { clock } from '../blocks/media/video/videoTime';
import { useReaderTheme } from '../theme';
import { RxNoteContext } from './RxNote';
import { span } from './showMe';

type Clip = Extract<RxPart, { type: 'clip' }>;

/**
 * A video part of Rx's answer, beside the note (boards Rx2VideoWeb, Rx2States2 "Video won't play"): the note's own
 * player plays it in place, so here it is one row. A tap plays the part in the note (`media.playRange`). The row says
 * what the note's player is doing: playing while it plays (a tap plays the part again), and that the video will not
 * load when it could not (a tap tries again). Rx never starts the video itself.
 */
export function RxClipRow({ part, cued, onPlay }: { part: Clip; cued: boolean; onPlay: () => void }) {
  const t = useReaderTheme();
  const now = useContext(RxNoteContext)?.playing;
  const state = useSyncExternalStore(
    (l) => now?.subscribe(l) ?? (() => undefined),
    () => now?.stateOf(noteVideo(part.block)) ?? null,
    () => null,
  );
  const playing = cued && state === 'playing';
  const failed = cued && state === 'failed';
  const what = `${part.chapter?.title ?? part.title} · ${span(part.from, part.to)} of ${clock(part.durationSec)}`;
  const title = failed ? 'The video won’t load right now' : playing ? 'Playing in your note' : 'Play in your note';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={failed ? `The video won’t load right now. Try again: ${what}` : `${playing ? 'Playing in your note. Play again' : 'Play in your note'}: ${what}`}
      onPress={onPlay}
      style={({ pressed }) => [styles.row, { backgroundColor: t.tealTint }, pressed && styles.pressed]}
    >
      <View style={[styles.disc, { backgroundColor: t.surface }]}>
        <PlayIcon size={16} tint={t.ink} />
      </View>
      <View style={styles.words}>
        <Text style={[styles.title, { color: t.tealText }]} accessibilityLiveRegion="polite">
          {title}
        </Text>
        <Text style={[styles.what, { color: t.secondary }]}>{failed ? 'Here is the answer in words. Tap to try again.' : what}</Text>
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
