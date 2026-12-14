import { StatePanel } from '@skillrx/ui';
import { StyleSheet, View } from 'react-native';
import { MeterPill } from '../meter/MeterPill';
import type { PillPlace } from '../meter/usePillWord';
import type { Banner } from '../states/model';
import { readerPalette, useReaderTheme } from './theme';

interface Props {
  /** The last free minutes' pill: seconds left, or null when it is not shown. */
  meterSeconds: number | null;
  /** The block the pill promises she finishes: the one she reads, or the one the voice says (`stopWord`). */
  place: PillPlace;
  /** Offline (board "States"): the note stays open and picks wait on the device. */
  offline: Banner | null;
  /** The note's column width: the strip lines up with it. */
  contentWidth: number;
}

/** The strip under the reader's bar: the meter's pill and the offline line. */
export function ReaderStrip({ meterSeconds, place, offline, contentWidth }: Props) {
  const t = useReaderTheme();
  return (
    <>
      {meterSeconds !== null ? <MeterPill remainingSeconds={meterSeconds} place={place} /> : null}
      {offline ? (
        <View style={[styles.offline, { maxWidth: contentWidth + 24 }]}>
          <StatePanel fill announce="status" title={offline.title} body={offline.body} chip={offline.chip} palette={readerPalette(t)} />
        </View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  offline: { width: '100%', alignSelf: 'center', paddingHorizontal: 12, paddingVertical: 8 },
});
