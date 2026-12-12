import type { Block } from '@skillrx/contracts';
import { StyleSheet, View } from 'react-native';
import { MediaCaption } from './MediaCaption';
import { PictureFrame } from './PictureFrame';
import { usePictureWidth } from './usePictureWidth';

type ImageBlock = Extract<Block, { type: 'image' }>;

/**
 * A picture in the note (board "Reader with media: an image"): the picture, its caption and credit. "Tap to zoom" and
 * the zoom viewer wait for the viewer's own board (review H1): zoom must pinch on every platform, not only iOS.
 */
export function ImageView({ block, pageRef }: { block: ImageBlock; pageRef: string | null }) {
  const { width, shift, inset, maxHeight } = usePictureWidth();
  return (
    <View style={[styles.figure, { marginLeft: shift }]}>
      <PictureFrame asset={block.asset} alt={block.longDescription ? `${block.alt}. ${plain(block.longDescription)}` : block.alt} width={width} maxHeight={maxHeight} />
      <MediaCaption caption={block.caption} credit={block.source.credit} pageRef={pageRef} inset={inset} />
    </View>
  );
}

const plain = (spans: ReadonlyArray<{ text: string }>): string => spans.map((s) => s.text).join('');

const styles = StyleSheet.create({ figure: { gap: 8 } });
