import { FILM_H, FILM_W, type FilmLayer, type FilmScene } from '@skillrx/contracts';
import { filmLook, filmWords, font } from '@skillrx/tokens';
import { memo, useId, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, Ellipse, LinearGradient, Rect, Stop } from 'react-native-svg';
import { LayerDrawing } from './LayerDrawing';
import { Mover } from './Mover';
import { pivotOf } from './box';
import { ART_BACK, figuresIn, flowLines, wordWays } from './flow';
import { groupsOf, stillTrack, type Track, trackOf } from './track';

const round = (cx: number, cy: number, r: number, every: number): FilmLayer => ({ id: `round-${cx}`, shapes: [{ kind: 'ellipse', cx, cy, rx: r, ry: r }], loop: 'float', every });
/** Two soft rounds that drift behind every picture. */
const ROUNDS = [round(60, 80, 130, 7), round(350, 300, 150, 8)];
const FRONT: FilmLayer = { id: 'front', shapes: [{ kind: 'rect', x: 0, y: 0, w: FILM_W, h: FILM_H }], enter: 'fade' };
/** Letters of a line that surely fit in one row. */
const LINE_ROW = 38;
const held = (show: number, grow = 1): Track => ({ at: [0, 1], poses: [0, 1].map(() => ({ x: 0, y: 0, sx: grow, sy: grow, turn: 0, show })) });

/**
 * One scene of a film at its size: the ground, the layers on their ways, and its words. Not `begun`: its first picture.
 * `calm` (less motion): everything in its place, and the words change by fading.
 */
export const SceneStage = memo(function SceneStage({ scene, secs, scale, playing, calm, begun }: { scene: FilmScene; secs: number; scale: number; playing: boolean; calm: boolean; begun: boolean }) {
  const id = `g${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const [width, height] = [FILM_W * scale, FILM_H * scale];
  const look = filmLook[scene.look];
  const still = calm || !begun;
  const lines = useMemo(() => flowLines(scene.say), [scene.say]);
  const way = useMemo(() => {
    const of = (l: FilmLayer) => (still ? stillTrack(l, secs) : trackOf(l, secs));
    return { groups: groupsOf(scene.layers).map((g) => ({ layers: g, track: of(g[0]!), at: pivotOf(g[0]!) })), rounds: ROUNDS.map(of), front: of(FRONT) };
  }, [scene, secs, still]);
  // Under the title: first its line (one row or two), then the sentence, for which it rises.
  const tall = (scene.line.length > LINE_ROW ? 2 : 1) * filmWords.line.line;
  const rise = Math.max(0, lines.length * filmWords.flow.line - tall);
  const said = useMemo(() => {
    const w = wordWays(scene, calm, rise);
    if (!begun) return { art: held(1), title: held(1), line: held(1), flow: w.flow.map(() => held(0)) };
    return { art: calm ? held(1, ART_BACK) : trackOf(w.art, secs), title: trackOf(w.title, secs), line: trackOf(w.line, secs), flow: w.flow.map((l) => trackOf(l, secs)) };
  }, [scene, secs, calm, begun, rise]);
  const mover = { secs, scale, playing: playing && !still, width, height };
  const wordMover = { ...mover, playing, pivot: { x: 0, y: 0 } };
  const foot = { left: 20 * scale, right: 16 * scale, bottom: 24 * scale };
  // With less motion the title is where the sentence needs it from the start.
  const under = begun && calm ? tall + rise : tall;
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
      <Mover {...mover} track={said.art} pivot={{ x: width / 2, y: 0 }}>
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
      </Mover>
      <Svg width={width} height={height} style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <LinearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0.66" stopColor={filmWords.shade} stopOpacity={0} />
            <Stop offset="0.86" stopColor={filmWords.shade} stopOpacity={0.88} />
          </LinearGradient>
        </Defs>
        <Rect width={width} height={height} fill={`url(#${id}s)`} />
      </Svg>
      <Mover {...wordMover} track={said.title}>
        <View style={[styles.words, foot, { bottom: foot.bottom + (under + 4) * scale }]}>
          <Text style={[styles.title, sized(filmWords.title, scale)]} allowFontScaling={false}>{scene.title}</Text>
        </View>
      </Mover>
      <Mover {...wordMover} track={said.line}>
        <Text style={[styles.words, styles.line, sized(filmWords.line, scale), { left: foot.left, right: foot.right, top: height - foot.bottom - under * scale }]} allowFontScaling={false}>{scene.line}</Text>
      </Mover>
      {lines.map((l, i) => (
        <Mover key={i} {...wordMover} track={said.flow[i]!}>
          <Text style={[styles.words, styles.line, sized(filmWords.flow, scale), { left: foot.left, right: foot.right, top: height - foot.bottom - (tall + rise - i * filmWords.flow.line) * scale }]} numberOfLines={1} allowFontScaling={false}>
            {figuresIn(l).map((r, k) => (r.figure ? <Text key={k} style={styles.figure}>{r.text}</Text> : r.text))}
          </Text>
        </Mover>
      ))}
    </Mover>
  );
});

const sized = (t: { size: number; line: number }, scale: number) => ({ fontSize: t.size * scale, lineHeight: t.line * scale });

const styles = StyleSheet.create({
  words: { position: 'absolute' },
  title: { fontFamily: font.headingBold, color: filmWords.ink },
  line: { fontFamily: font.uiMedium, color: filmWords.soft },
  figure: { fontFamily: font.uiSemibold, color: filmWords.figure },
});
