import type { Block } from '@skillrx/contracts';
import { font, touchTarget, type } from '@skillrx/tokens';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../../theme';
import { LabelLegend } from './LabelLegend';
import { LabelPins } from './LabelPins';
import { MediaCaption } from './MediaCaption';
import { PictureFrame } from './PictureFrame';
import { pictureBox } from './pictureUrl';
import { usePictureWidth } from './usePictureWidth';
import { ZoomViewer } from './ZoomViewer';

type LabelledBlock = Extract<Block, { type: 'labelled-image' }>;

/**
 * A labelled picture (board "Reader with media: a labelled image"). With "Test me" on, the labels start hidden and the
 * doctor names each one in their head, then taps its pin or row to check; with it off, every label shows. Nothing is
 * recorded: this is the doctor checking themselves, never a mark.
 */
export function LabelledImageView({ block, pageRef }: { block: LabelledBlock; pageRef: string | null }) {
  const t = useReaderTheme();
  const { width, shift, inset } = usePictureWidth();
  const [testing, setTesting] = useState(block.selfTest);
  const [revealed, setRevealed] = useState<ReadonlySet<string>>(new Set());
  const [zoomed, setZoomed] = useState(false);
  const shown = (id: string) => !testing || revealed.has(id);
  const reveal = (id: string) => setRevealed((r) => new Set(r).add(id));
  const box = pictureBox(block.asset, width);
  const named = block.labels.filter((l) => shown(l.id)).length;
  return (
    <View style={[styles.figure, { marginLeft: shift }]}>
      <View style={[styles.head, { paddingHorizontal: inset }]}>
        <Text style={[styles.title, { color: t.ink }]}>{block.alt}</Text>
        {block.selfTest ? (
          <Pressable accessibilityRole="switch" accessibilityState={{ checked: testing }} accessibilityLabel="Test me" onPress={() => setTesting((v) => !v)} style={styles.toggle}>
            <Text style={[styles.toggleLabel, { color: t.ink }]}>Test me</Text>
            <View style={[styles.track, { backgroundColor: testing ? t.teal : t.control }]}>
              <View style={[styles.knob, testing ? styles.knobOn : styles.knobOff, { backgroundColor: t.surface }]} />
            </View>
          </Pressable>
        ) : null}
      </View>
      <PictureFrame
        asset={block.asset}
        alt={block.alt}
        width={width}
        onZoom={block.zoom ? () => setZoomed(true) : undefined}
        overlay={<LabelPins labels={block.labels} width={box.width} height={box.height} shown={shown} onPin={reveal} />}
      />
      {testing ? (
        <Text style={[styles.progress, { color: t.muted, paddingHorizontal: inset }]} accessibilityLiveRegion="polite">
          {named === block.labels.length ? `All ${named} named.` : `${named} of ${block.labels.length} named. Tap a pin or a row to check yourself.`}
        </Text>
      ) : null}
      <LabelLegend labels={block.labels} shown={shown} onReveal={reveal} />
      <MediaCaption caption={block.caption} credit={block.source.credit} pageRef={pageRef} inset={inset} />
      {block.zoom ? <ZoomViewer open={zoomed} asset={block.asset} alt={block.alt} onClose={() => setZoomed(false)} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  figure: { gap: 10 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { flex: 1, fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: type.body.line },
  toggle: { minHeight: touchTarget, flexDirection: 'row', alignItems: 'center', gap: 10 },
  toggleLabel: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line },
  track: { width: 48, height: 28, borderRadius: 14 },
  knob: { position: 'absolute', top: 3, width: 22, height: 22, borderRadius: 11 },
  knobOn: { right: 3 },
  knobOff: { left: 3 },
  progress: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
});
