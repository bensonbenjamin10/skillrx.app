import { openNotes as c, color } from '@skillrx/tokens';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Moving } from './Moving';
import type { ScenePage } from './pages';
import { barTrack, coverTrack } from './track';

const W = 252;
const H = 104;
const FACE = { fever: c.feverTint, beat: c.beatTint, murmur: c.murmurTint, chart: c.chartTint } as const;
const BARS = [
  { share: 0.35, tint: color.asideActive },
  { share: 0.6, tint: c.chartMid },
  { share: 0.85, tint: color.teal },
] as const;

const line = (points: Array<[number, number]>): string => points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
const steps = (n: number): number[] => Array.from({ length: n + 1 }, (_, i) => i);
/** Three evening spikes, a sinus rhythm, and an ejection murmur between two sounds. */
const DRAWN: Record<'fever' | 'beat' | 'murmur', { d: string; tint: string; width: number }> = {
  fever: { d: line(steps(90).map((i) => [12 + (i * (W - 24)) / 90, H * 0.72 - Math.max(0, Math.sin((i / 90) * Math.PI * 6 - 1.2)) ** 3 * H * 0.5])), tint: c.fever, width: 3.4 },
  beat: {
    d: line(steps(160).map((i) => {
      const q = (i / 40) % 1;
      const spike = q > 0.4 && q < 0.48 ? 44 * Math.sin(((q - 0.4) / 0.08) * Math.PI) : q > 0.62 && q < 0.8 ? 9 * Math.sin(((q - 0.62) / 0.18) * Math.PI) : 0;
      return [8 + (i * (W - 16)) / 160, H * 0.6 - spike];
    })),
    tint: color.teal,
    width: 3,
  },
  murmur: {
    d: steps(43).map((i) => {
      const q = (i % 22) / 22;
      const a = q < 0.6 ? Math.max(3, Math.sin((q / 0.6) * Math.PI) * 30) : 3;
      return `M${14 + i * 5.2} ${H / 2 - a}V${H / 2 + a}`;
    }).join(''),
    tint: c.murmur,
    width: 2.6,
  },
};

/** The page's figure, drawing itself as the page is read: a curve uncovered from its left, or a chart's bars growing. */
export function NoteFigure({ page, kind }: { page: number; kind: ScenePage['figure'] }) {
  const cover = useMemo(() => coverTrack(page, W), [page]);
  const bars = useMemo(() => BARS.map((b) => barTrack(page, b.share)), [page]);
  if (kind === 'chart')
    return (
      <View style={[styles.box, styles.chart, { backgroundColor: FACE.chart }]}>
        {BARS.map((b, i) => (
          <View key={b.share} style={styles.barTrack}>
            <Moving track={bars[i]!} style={[styles.bar, { backgroundColor: b.tint }]} />
          </View>
        ))}
      </View>
    );
  const f = DRAWN[kind];
  return (
    <View style={[styles.box, { backgroundColor: FACE[kind] }]}>
      <Svg width={W} height={H}>
        <Path d={f.d} stroke={f.tint} strokeWidth={f.width} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </Svg>
      <Moving track={cover} style={[styles.cover, { backgroundColor: FACE[kind] }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: W, height: H, borderRadius: 8, overflow: 'hidden' },
  cover: { position: 'absolute', top: 0, left: 0, width: W, height: H },
  chart: { paddingHorizontal: 14, paddingVertical: 14, justifyContent: 'space-between' },
  barTrack: { height: 16, borderRadius: 5, overflow: 'hidden', backgroundColor: c.chartTrack },
  bar: { width: '100%', height: 16, borderRadius: 5, transformOrigin: 'left center' },
});
