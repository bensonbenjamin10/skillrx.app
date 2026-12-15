import type { Block } from '@skillrx/contracts';
import { radius } from '@skillrx/tokens';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ringOfBox } from '../../rx/ring';
import { RxRing } from '../../rx/RxRing';
import { useRings } from '../../rx/select';
import { PictureInk } from '../../ink/PictureInk';
import { MediaCaption } from './MediaCaption';
import { PictureFrame } from './PictureFrame';
import { usePictureWidth } from './usePictureWidth';
import { ZoomViewer } from './zoom/ZoomViewer';

type ImageBlock = Extract<Block, { type: 'image' }>;

/**
 * A picture in the note (board "Reader with media: an image"): the picture, "Tap to zoom" (unless the note turned zoom
 * off), its caption and credit. Zoom opens the viewer (boards "Picture zoom"). Where Rx marked the whole picture, its
 * ring goes round the picture alone, never a tint over it (board RxBlockStates).
 */
export function ImageView({ block, pageRef }: { block: ImageBlock; pageRef: string | null }) {
  const { width, shift, inset, maxHeight } = usePictureWidth();
  const [zoomed, setZoomed] = useState(false);
  const rings = useRings(block.id);
  const alt = block.longDescription ? `${block.alt}. ${plain(block.longDescription)}` : block.alt;
  return (
    <View style={[styles.figure, { marginLeft: shift }]}>
      <PictureFrame asset={block.asset} alt={alt} width={width} maxHeight={maxHeight} onZoom={block.zoom ? () => setZoomed(true) : undefined} around={<><RxRing marks={rings} shape={ringOfBox(radius.lg)} /><PictureInk block={block.id} /></>} />
      <MediaCaption caption={block.caption} credit={block.source.credit} pageRef={pageRef} inset={inset} />
      {block.zoom ? (
        <ZoomViewer open={zoomed} onClose={() => setZoomed(false)} asset={block.asset} title={block.alt} alt={alt} caption={block.caption} credit={block.source.credit} />
      ) : null}
    </View>
  );
}

const plain = (spans: ReadonlyArray<{ text: string }>): string => spans.map((s) => s.text).join('');

const styles = StyleSheet.create({ figure: { gap: 8 } });
