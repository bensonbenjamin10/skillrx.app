import { font, radius, touchTarget, type } from '@skillrx/tokens';
import { useState, type ReactNode } from 'react';
import { Image, PixelRatio, Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../../theme';
import { PictureIcon } from './PictureIcon';
import { type Asset, pictureBox, pictureUrl } from './pictureUrl';
import { ZoomIcon } from './ZoomIcon';

interface Props {
  asset: Asset;
  alt: string;
  width: number;
  /** Shown over the picture (a labelled image's pins), in the picture's own box. */
  overlay?: ReactNode;
  /** The zoom chip; omitted when the note turned zoom off. */
  onZoom?: () => void;
}

/**
 * A picture of the note in its rounded box (boards "Reader with media"): the stored size that covers the box, "Tap to
 * zoom" in the corner. When the picture cannot load (offline, board "Reader with media offline") the box becomes its
 * description: "Picture not downloaded" and the alt text, so the doctor still learns what it shows.
 */
export function PictureFrame({ asset, alt, width, overlay, onZoom }: Props) {
  const t = useReaderTheme();
  const [failed, setFailed] = useState(false);
  const box = pictureBox(asset, width);
  if (failed)
    return (
      <View accessibilityRole="image" accessibilityLabel={alt} style={[styles.missing, { width, borderColor: t.control, backgroundColor: t.surface }]}>
        <View style={styles.missingHead}>
          <PictureIcon tint={t.muted} />
          <Text style={[styles.missingLabel, { color: t.muted }]}>Picture not downloaded</Text>
        </View>
        <Text style={[styles.missingAlt, { color: t.ink }]}>{alt}</Text>
      </View>
    );
  return (
    <View style={[box, styles.frame, { backgroundColor: t.panel }]}>
      <Image
        source={{ uri: pictureUrl(asset, width, PixelRatio.get()) }}
        style={box}
        resizeMode="cover"
        accessible
        accessibilityLabel={alt}
        onError={() => setFailed(true)}
      />
      {overlay}
      {onZoom ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Zoom the picture" onPress={onZoom} style={styles.zoom} hitSlop={4}>
          <ZoomIcon tint={ZOOM_INK} />
          <Text style={styles.zoomLabel}>Tap to zoom</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/** The zoom chip sits on the picture, not the page, so it keeps one dark glass and white ink in every theme. */
const ZOOM_INK = '#FFFFFF';

const styles = StyleSheet.create({
  frame: { borderRadius: radius.lg, overflow: 'hidden', position: 'relative' },
  zoom: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    height: touchTarget,
    paddingHorizontal: 14,
    borderRadius: touchTarget / 2,
    backgroundColor: 'rgba(15,27,45,0.78)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  zoomLabel: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: ZOOM_INK },
  missing: { minHeight: 150, borderWidth: 1.5, borderStyle: 'dashed', borderRadius: radius.lg, padding: 16, gap: 8 },
  missingHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  missingLabel: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line },
  missingAlt: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: 22 },
});
