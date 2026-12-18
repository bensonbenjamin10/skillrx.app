import type { Block } from '@skillrx/contracts';
import { font, radius, touchTarget, type } from '@skillrx/tokens';
import { Switch } from '@skillrx/ui';
import { useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { ringOfBox } from '../../rx/ring';
import { RxRing } from '../../rx/RxRing';
import { useKeptLabels, useRings, useRxLabel } from '../../rx/select';
import { useReaderTheme } from '../../theme';
import { LabelLegend } from './LabelLegend';
import { LabelPins } from './LabelPins';
import { MediaCaption } from './MediaCaption';
import { PictureInk } from '../../ink/PictureInk';
import { PictureFrame } from './PictureFrame';
import { pictureBox } from './pictureUrl';
import { usePictureWidth } from './usePictureWidth';
import { chipCorner } from './zoom/chipCorner';
import { ZoomViewer } from './zoom/ZoomViewer';

type LabelledBlock = Extract<Block, { type: 'labelled-image' }>;

/** The web's words for a pointer (boards "…, web"); touch says tap. */
const CHECK = Platform.OS === 'web' ? 'Select a pin or a row to check yourself.' : 'Tap a pin or a row to check yourself.';

/**
 * A labelled picture (board "Reader with media: a labelled image"). With "Test me" on, the labels start hidden and the
 * doctor names each one in their head, then taps its pin or row to check; turning it on again starts a fresh round;
 * with it off, every label shows. Nothing is recorded: this is the doctor checking themselves, never a mark. The label
 * Rx's answer points at is lit on this same picture (boards Rx2PicturePhone, Rx2PictureTablet); where Rx marked the
 * whole picture, its ring goes round the picture alone (its title, legend and credit stay outside; board RxBlockStates).
 */
export function LabelledImageView({ block, pageRef }: { block: LabelledBlock; pageRef: string | null }) {
  const t = useReaderTheme();
  const { width, shift, inset, maxHeight } = usePictureWidth();
  const [testing, setTesting] = useState(block.selfTest);
  const [revealed, setRevealed] = useState<ReadonlySet<string>>(new Set());
  const [zoomed, setZoomed] = useState(false);
  // The label Rx is showing is seen even while the doctor tests themselves, for as long as Rx shows it (`image.showLabel`).
  const lit = useRxLabel(block.id);
  const rings = useRings(block.id);
  const kept = useKeptLabels(block.id);
  const shown = (id: string) => !testing || revealed.has(id) || id === lit;
  const reveal = (id: string) => setRevealed((r) => new Set(r).add(id));
  const toggle = (on: boolean) => {
    if (on) setRevealed(new Set());
    setTesting(on);
  };
  const box = pictureBox(block.asset, width, maxHeight);
  // A label Rx lit is shown, not named: the count is the doctor's own.
  const named = block.labels.filter((l) => !testing || revealed.has(l.id)).length;
  return (
    <View style={[styles.figure, { marginLeft: shift }]}>
      {block.title || block.selfTest ? (
        <View style={[styles.head, { paddingHorizontal: inset }]}>
          <Text style={[styles.title, { color: t.ink }]} accessibilityRole="header">
            {block.title ?? ''}
          </Text>
          {block.selfTest ? (
            <View style={styles.toggle}>
              <Text style={[styles.toggleLabel, { color: t.ink }]} importantForAccessibility="no" accessibilityElementsHidden>
                Test me
              </Text>
              <Switch value={testing} onValueChange={toggle} accessibilityLabel="Test me" colors={{ on: t.teal, off: t.muted, thumb: t.surface }} />
            </View>
          ) : null}
        </View>
      ) : null}
      <PictureFrame
        asset={block.asset}
        alt={block.alt}
        width={width}
        maxHeight={maxHeight}
        overlay={<LabelPins labels={block.labels} width={box.width} height={box.height} shown={shown} onPin={testing ? reveal : undefined} lit={lit} kept={kept} />}
        onZoom={() => setZoomed(true)}
        zoomCorner={chipCorner(block.labels, box)}
        around={<><RxRing marks={rings} shape={ringOfBox(radius.lg)} /><PictureInk block={block.id} /></>}
      />
      {testing ? (
        <Text style={[styles.progress, { color: t.muted, paddingHorizontal: inset }]} accessibilityLiveRegion="polite">
          {named === block.labels.length ? `All ${named} named.` : `${named} of ${block.labels.length} named. ${CHECK}`}
        </Text>
      ) : null}
      <LabelLegend labels={block.labels} shown={shown} onReveal={reveal} lit={lit} kept={kept} />
      <MediaCaption caption={block.caption} credit={block.source.credit} pageRef={pageRef} inset={inset} />
      <ZoomViewer
        open={zoomed}
        onClose={() => setZoomed(false)}
        asset={block.asset}
        title={block.title ?? block.source.title}
        alt={block.alt}
        caption={block.caption}
        credit={block.source.credit}
        labels={{ pins: block.labels, shown, lit }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  figure: { gap: 10 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { flex: 1, fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: type.body.line },
  toggle: { minHeight: touchTarget, flexDirection: 'row', alignItems: 'center', gap: 10 },
  toggleLabel: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line },
  progress: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
});
