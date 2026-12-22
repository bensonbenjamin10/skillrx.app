import { font, touchTarget, type } from '@skillrx/tokens';
import { useReaderLayout } from '@skillrx/ui';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { MeterPill } from '../meter/MeterPill';
import type { PillPlace } from '../meter/usePillWord';
import { useReaderTheme } from './theme';

interface Props {
  /** The last free minutes' pill: seconds left, or null when it is not shown. */
  meterSeconds: number | null;
  /** The block the pill promises she finishes: the one she reads, or the one the voice says (`stopWord`). */
  place: PillPlace;
  /** Offline (board StateReaderOffline): the note stays open and picks wait on the device. */
  offline: string | null;
}

/** The strip under the reader's bar: the meter's pill, and the offline line, one quiet band whose words start with the note's. */
export function ReaderStrip({ meterSeconds, place, offline }: Props) {
  const t = useReaderTheme();
  const { gutter, marginLeft, contentWidth, layoutClass } = useReaderLayout();
  return (
    <>
      {meterSeconds !== null ? <View style={layoutClass === 'phone' ? null : { marginLeft, width: contentWidth }}><MeterPill remainingSeconds={meterSeconds} place={place} /></View> : null}
      {offline ? (
        <View {...(Platform.OS === 'web' ? { role: 'status' as const } : { accessibilityLiveRegion: 'polite' as const })} style={[styles.offline, { backgroundColor: t.panel, paddingLeft: Math.max(marginLeft, gutter), paddingRight: gutter }]}>
          <Text style={[styles.text, { color: t.secondary }]}>{offline}</Text>
        </View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  offline: { minHeight: touchTarget, justifyContent: 'center', paddingVertical: 6 },
  text: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
});
