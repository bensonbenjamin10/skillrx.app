import { FILM_STEP_SECONDS, filmSeconds, type UpdateBlock } from '@skillrx/contracts';
import { font, onDrawing, readerTheme, type, updateType } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SceneView } from '../drawing/SceneView';
import { useSteps } from '../drawing/useSteps';
import { Icon } from '../Icon';
import { useSpoken } from '../useSpoken';
import { lengthWords } from '../words';

const t = readerTheme.paper;

/**
 * A short film (board ArticlePhone): its first picture with a play circle and its length. It plays in place from our
 * drawings with its words on the picture, as a film's subtitles; a tap stops it and starts it again.
 */
export function FilmFigure({ block, width, height }: { block: Extract<UpdateBlock, { type: 'film' }>; width: number; height: number }) {
  const { scene, steps, title, caption } = block;
  const play = useSteps(steps.length, FILM_STEP_SECONDS * 1000);
  const total = filmSeconds(steps);
  const now = steps[play.step]!;
  const begun = play.playing || play.step > 0;
  useSpoken(begun ? `${now.title}. ${now.line}` : null);
  const does = play.playing ? 'Pause video' : play.last ? 'Play video again' : 'Play video';
  return (
    <View>
      <Pressable accessibilityRole="button" accessibilityLabel={`${does}: ${title}, ${total} seconds`} onPress={play.toggle}>
        <SceneView scene={scene} step={now} width={width} height={height} radius={16} quiet>
          {play.playing ? null : (
            <View pointerEvents="none" style={styles.middle}>
              <View style={styles.circle}>
                <Icon name="play" size={30} tint={t.ink} filled />
              </View>
            </View>
          )}
          {begun ? (
            <View pointerEvents="none" style={styles.said}>
              <Text style={styles.saidTitle}>{now.title}</Text>
              <Text style={styles.saidLine}>{now.line}</Text>
              <View style={styles.track}>
                <View style={[styles.done, { width: `${((play.step + 1) / steps.length) * 100}%` }]} />
              </View>
            </View>
          ) : (
            <View pointerEvents="none" style={styles.length}>
              <Text style={styles.lengthText}>{lengthWords(total)}</Text>
            </View>
          )}
        </SceneView>
      </Pressable>
      <Text style={styles.caption}>{caption}</Text>
      {/* The words on the picture, for a screen reader: each as it comes. */}
      <Text accessibilityLiveRegion="polite" style={styles.heard}>
        {begun ? `${now.title}. ${now.line}` : ''}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  middle: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  circle: { width: 60, height: 60, borderRadius: 30, backgroundColor: onDrawing.play, alignItems: 'center', justifyContent: 'center' },
  length: { position: 'absolute', right: 10, bottom: 10, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, backgroundColor: onDrawing.length },
  lengthText: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: 16, color: onDrawing.words },
  said: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 14, paddingTop: 8, paddingBottom: 12, backgroundColor: onDrawing.pill },
  saidTitle: { fontFamily: font.uiSemibold, fontSize: updateType.meta.size, lineHeight: updateType.meta.line, color: onDrawing.words },
  saidLine: { fontFamily: font.ui, fontSize: updateType.meta.size, lineHeight: 19, color: onDrawing.words },
  track: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 4, backgroundColor: onDrawing.length },
  done: { height: 4, backgroundColor: onDrawing.words },
  caption: { paddingTop: 8, fontFamily: font.ui, fontSize: updateType.meta.size, lineHeight: updateType.meta.line, color: t.muted },
  heard: { position: 'absolute', width: 1, height: 1, overflow: 'hidden', opacity: 0 },
});
