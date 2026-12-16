import type { Block } from '@skillrx/contracts';
import { font, radius, stage, type } from '@skillrx/tokens';
import { useEffect, useMemo, useState } from 'react';
import { Image, PixelRatio, StyleSheet, Text, View } from 'react-native';
import { inkExtent, placeLine, type InkLine } from '../ink/engine';
import { InkPainter } from '../ink/InkPainter';
import { DIMMED_OPACITY, paintLines } from '../ink/paint';
import { pictureUrl } from '../blocks/media/pictureUrl';
import { usePicturePass } from '../blocks/media/usePicturePass';
import { useReaderTheme } from '../theme';
import { pictureCrop } from './inkCrop';

/** The crop's height (board MarksInk: the row's width, 112 high). */
const PICTURE_H = 112;

type Picture = Extract<Block, { type: 'image' | 'labelled-image' }>;

interface Props {
  block: Picture;
  /** Her ink on the picture (`box` space). */
  lines: readonly InkLine[];
  dimmed: boolean;
  /** Load the picture and paint the ink (the row is near the list's view); the box holds its height either way. */
  draw: boolean;
  /** What a screen reader hears the ink is on: the picture's short text. */
  onWords: (words: string) => void;
}

/**
 * Ink on a picture as My marks shows it (R1-178; boards MarksInk, "Your ink · Picture"): the part of the picture round
 * the ink, filling the row's width, with the ink on it at the same scale and the picture's short text at its foot. While
 * the picture cannot load the box is the panel's colour, with the ink on it.
 */
export function PictureCrop({ block, lines, dimmed, draw, onWords }: Props) {
  const t = useReaderTheme();
  const access = usePicturePass();
  const [boxW, setBoxW] = useState(0);
  // The address that failed to load: a new one (another width or scale) is tried (review L6).
  const [failed, setFailed] = useState<string | null>(null);
  const ratio = block.asset.height / block.asset.width;
  // The ink with the picture 1 wide (`box` ink is shares of the picture's drawn frame).
  const unit = useMemo(() => lines.map((l) => placeLine(l, { width: 1, height: ratio })), [lines, ratio]);
  const crop = useMemo(() => {
    const e = inkExtent(unit);
    return e && boxW > 0 ? pictureCrop(e, ratio, { width: boxW, height: PICTURE_H }) : null;
  }, [unit, ratio, boxW]);
  useEffect(() => onWords(block.alt), [block.alt, onWords]);
  const url = crop && draw && access.pass ? pictureUrl(block.asset, crop.scale, PixelRatio.get(), access.pass) : null;
  const ink = crop && draw ? unit.map((l) => ({ line: l.line, width: l.width * crop.scale, points: l.points.map((p) => ({ x: crop.left + p.x * crop.scale, y: crop.top + p.y * crop.scale })) })) : null;
  return (
    <View pointerEvents="none" onLayout={(e) => setBoxW(e.nativeEvent.layout.width)} style={[styles.box, { backgroundColor: t.panel }]}>
      {crop && url && url !== failed ? (
        <Image
          source={{ uri: url }}
          style={[styles.picture, { left: crop.left, top: crop.top, width: crop.scale, height: crop.scale * ratio }]}
          resizeMode="cover"
          accessible={false}
          onError={() => setFailed(url)}
        />
      ) : null}
      {ink ? <InkPainter lines={paintLines(ink, t)} width={Math.ceil(boxW)} height={PICTURE_H} opacity={dimmed ? DIMMED_OPACITY : undefined} /> : null}
      <Text numberOfLines={1} style={[styles.label, { backgroundColor: stage.plate, color: stage.onStage }]}>
        {block.alt}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignSelf: 'stretch', height: PICTURE_H, borderRadius: radius.md, overflow: 'hidden' },
  picture: { position: 'absolute' },
  // The picture's text at its foot, on a plate so it reads over a light picture as well as a dark one.
  label: { position: 'absolute', left: 8, bottom: 8, maxWidth: '80%', borderRadius: radius.sm, paddingHorizontal: 6, paddingVertical: 2, overflow: 'hidden', fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line },
});
