import { FILM_ART_H, FILM_H, FILM_W, type FilmLayer, type FilmScene } from '@skillrx/contracts';
import { filmLook, filmWords, font } from '@skillrx/tokens';
import { memo, useId, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, Ellipse, LinearGradient, Rect, Stop } from 'react-native-svg';
import { LayerDrawing } from './LayerDrawing';
import { Mover } from './Mover';
import { pivotOf } from './box';
import { groupsOf, stillTrack, trackOf } from './track';

const round = (cx: number, cy: number, r: number, every: number): FilmLayer => ({ id: `round-${cx}`, shapes: [{ kind: 'ellipse', cx, cy, rx: r, ry: r }], loop: 'float', every });
/** Two soft rounds that drift behind every picture, and its words coming up from under it. */
const ROUNDS = [round(60, 80, 130, 7), round(350, 300, 150, 8)];
const WORDS: FilmLayer = { id: 'words', shapes: [{ kind: 'rect', x: 0, y: FILM_ART_H, w: FILM_W, h: FILM_H - FILM_ART_H }], enter: 'up', after: 0.1 };
const FRONT: FilmLayer = { id: 'front', shapes: WORDS.shapes, enter: 'fade' };

/** One scene of a film at its size: the ground, the layers on their ways, and its two lines. `still`: everything in its place, nothing moving. */
export const SceneStage = memo(function SceneStage({ scene, secs, scale, playing, still }: { scene: FilmScene; secs: number; scale: number; playing: boolean; still: boolean }) {
  const id = `g${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const [width, height] = [FILM_W * scale, FILM_H * scale];
  const look = filmLook[scene.look];
  const way = useMemo(() => {
    const of = (l: FilmLayer) => (still ? stillTrack(l, secs) : trackOf(l, secs));
    return { groups: groupsOf(scene.layers).map((g) => ({ layers: g, track: of(g[0]!), at: pivotOf(g[0]!) })), rounds: ROUNDS.map(of), words: of(WORDS), front: of(FRONT) };
  }, [scene, secs, still]);
  const mover = { secs, scale, playing: playing && !still, width, height };
  return (
    <Mover {...mover} track={way.front} pivot={{ x: 0, y: 0 }}>
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={look.top} />
            <Stop offset="1" stopColor={look.foot} />
          </LinearGradient>
        </Defs>
        <Rect width={width} height={height} fill={`url(#${id})`} />
      </Svg>
      {way.rounds.map((t, i) => {
        const s = ROUNDS[i]!.shapes[0]!;
        return s.kind === 'ellipse' ? (
          <Mover key={i} {...mover} track={t} pivot={{ x: 0, y: 0 }}>
            <Svg width={width} height={height} viewBox={`0 0 ${FILM_W} ${FILM_H}`}>
              <Ellipse cx={s.cx} cy={s.cy} rx={s.rx} ry={s.ry} fill={look.round} opacity={0.2} />
            </Svg>
          </Mover>
        ) : null;
      })}
      {way.groups.map(({ layers, track, at }) => {
        const c = layers[0]!.clip;
        const moving = (
          <Mover key={layers[0]!.id} {...mover} track={track} pivot={{ x: at.x * scale, y: at.y * scale }}>
            <LayerDrawing layers={layers} scale={scale} playing={playing} still={still} />
          </Mover>
        );
        if (!c) return moving;
        // Only what is inside its window shows; the window stays while the layer moves.
        return (
          <View key={layers[0]!.id} pointerEvents="none" style={{ position: 'absolute', overflow: 'hidden', left: c.x * scale, top: c.y * scale, width: c.w * scale, height: c.h * scale, borderRadius: (c.r ?? 0) * scale }}>
            <View style={{ position: 'absolute', left: -c.x * scale, top: -c.y * scale, width, height }}>{moving}</View>
          </View>
        );
      })}
      <Svg width={width} height={height} style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <LinearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0.66" stopColor={filmWords.shade} stopOpacity={0} />
            <Stop offset="0.86" stopColor={filmWords.shade} stopOpacity={0.88} />
          </LinearGradient>
        </Defs>
        <Rect width={width} height={height} fill={`url(#${id}s)`} />
      </Svg>
      <Mover {...mover} track={way.words} pivot={{ x: 0, y: 0 }}>
        <View style={[styles.words, { left: 20 * scale, right: 16 * scale, bottom: 26 * scale }]}>
          <Text style={[styles.title, { fontSize: filmWords.title.size * scale, lineHeight: filmWords.title.line * scale }]} allowFontScaling={false}>{scene.title}</Text>
          <Text style={[styles.line, { fontSize: filmWords.line.size * scale, lineHeight: filmWords.line.line * scale }]} allowFontScaling={false}>{scene.line}</Text>
        </View>
      </Mover>
    </Mover>
  );
});

const styles = StyleSheet.create({
  words: { position: 'absolute', gap: 4 },
  title: { fontFamily: font.headingBold, color: filmWords.ink },
  line: { fontFamily: font.uiMedium, color: filmWords.soft },
});
