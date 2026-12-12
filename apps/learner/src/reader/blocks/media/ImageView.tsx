import type { Block } from '@skillrx/contracts';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { MediaCaption } from './MediaCaption';
import { PictureFrame } from './PictureFrame';
import { usePictureWidth } from './usePictureWidth';
import { ZoomViewer } from './ZoomViewer';

type ImageBlock = Extract<Block, { type: 'image' }>;

/** A picture in the note (board "Reader with media: an image"): the picture, "Tap to zoom", its caption and credit. */
export function ImageView({ block, pageRef }: { block: ImageBlock; pageRef: string | null }) {
  const { width, shift, inset } = usePictureWidth();
  const [zoomed, setZoomed] = useState(false);
  return (
    <View style={[styles.figure, { marginLeft: shift }]}>
      <PictureFrame asset={block.asset} alt={block.longDescription ? `${block.alt}. ${plain(block.longDescription)}` : block.alt} width={width} onZoom={block.zoom ? () => setZoomed(true) : undefined} />
      <MediaCaption caption={block.caption} credit={block.source.credit} pageRef={pageRef} inset={inset} />
      {block.zoom ? <ZoomViewer open={zoomed} asset={block.asset} alt={block.alt} onClose={() => setZoomed(false)} /> : null}
    </View>
  );
}

const plain = (spans: ReadonlyArray<{ text: string }>): string => spans.map((s) => s.text).join('');

const styles = StyleSheet.create({ figure: { gap: 8 } });
