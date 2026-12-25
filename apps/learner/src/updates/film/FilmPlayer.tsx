import { FILM_H, FILM_W, type Film } from '@skillrx/contracts';
import { filmWords, onDrawing, readerTheme } from '@skillrx/tokens';
import { useReducedMotion } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon } from '../Icon';
import { useSpoken } from '../useSpoken';
import { Mover } from './Mover';
import { SceneStage } from './SceneStage';
import type { useFilm } from './useFilm';

/** The way of the line over the scene that is on. */
const FILL = { at: [0, 1], poses: [0.001, 1].map((sx) => ({ x: 0, y: 0, sx, sy: 1, turn: 0, show: 1 })) };

/** The film's picture (mock-up approved 25 Dec 2026): a tap plays it and stops it, and a line for each scene fills as it runs. */
export function FilmPlayer({ film, width, play }: { film: Film; width: number; play: ReturnType<typeof useFilm> }) {
  const calm = useReducedMotion();
  const scale = width / FILM_W;
  const height = Math.round(FILM_H * scale);
  const { scene, playing, begun, ended, round, seconds } = play;
  const total = Math.round(seconds.reduce((a, b) => a + b, 0));
  const does = playing ? 'Pause the film' : ended ? 'Play the film again' : 'Play the film';
  // The scene before stays under the one that fades in.
  const shown = begun ? [scene - 1, scene].filter((i) => i >= 0) : [0];
  const bar = (width - 28 - 5 * (film.scenes.length - 1)) / film.scenes.length;
  const now = film.scenes[scene]!;
  // The words on the picture, for a screen reader.
  const said = begun ? `${now.title}${/[.?!]$/.test(now.title) ? '' : '.'} ${now.line} ${now.say}` : null;
  useSpoken(said);
  return (
    <View>
      <Pressable accessibilityRole="button" accessibilityLabel={`${does}, ${total} seconds. ${film.alt}`} onPress={play.toggle} style={[styles.box, { width, height }]}>
        <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={StyleSheet.absoluteFill}>
          {shown.map((i) => (
            <SceneStage key={begun ? `${round}-${i}` : 'first'} scene={film.scenes[i]!} secs={seconds[i]!} scale={scale} playing={playing} calm={calm} begun={begun} />
          ))}
          <View style={styles.bars}>
            {film.scenes.map((_, i) => (
              <View key={i} style={[styles.bar, { width: bar }]}>
                {i < scene || ended ? <View style={styles.full} /> : null}
                {i === scene && begun && !ended ? (
                  <Mover key={round} track={FILL} secs={seconds[i]!} scale={1} pivot={{ x: 0, y: 0 }} playing={playing} width={bar} height={4}>
                    <View style={styles.full} />
                  </Mover>
                ) : null}
              </View>
            ))}
          </View>
          {/* Once words stand on it, over the picture: a doctor stops it to read. */}
          {playing ? null : (
            <View style={[styles.circle, { top: height * (begun ? 0.26 : 0.54), left: width / 2 - 36 }]}>
              <Icon name="play" size={34} tint={readerTheme.paper.ink} filled />
            </View>
          )}
        </View>
      </Pressable>
      <View accessibilityLiveRegion="polite" style={styles.heard}>
        <Text>{said ?? ''}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderRadius: 24, overflow: 'hidden', backgroundColor: filmWords.shade },
  bars: { position: 'absolute', top: 12, left: 14, right: 14, flexDirection: 'row', gap: 5 },
  bar: { height: 4, borderRadius: 2, overflow: 'hidden', backgroundColor: filmWords.track },
  full: { height: 4, width: '100%', backgroundColor: filmWords.ink },
  circle: { position: 'absolute', width: 72, height: 72, borderRadius: 36, backgroundColor: onDrawing.play, alignItems: 'center', justifyContent: 'center' },
  heard: { position: 'absolute', width: 1, height: 1, overflow: 'hidden' },
});
