import { READER_ASIDES, useReaderLayout } from '@skillrx/ui';
import { StyleSheet, View } from 'react-native';
import { RxStrip, type StripActions } from './RxStrip';
import { RxStripWide } from './RxStripWide';
import { stripOf, type Show } from './showMe';

interface Props extends StripActions {
  show: Show;
  /** Where Ask Rx is drawn here: it decides the strip's shape (the same words and buttons at every size). */
  frame: 'sheet' | 'panel' | 'dock';
}

/**
 * Rx's strip under the note, in the column's own flow, never over the text (boards Rx2ShowPhone, Rx2ShowPortrait,
 * Rx2ShowTablet): docked full-bleed on a phone; on a tablet and the web a card as wide as the reading column, at most
 * the docked card's width, lined up with the column.
 */
export function RxShowFoot({ show, frame, ...actions }: Props) {
  const { gutter, markLane, contentWidth } = useReaderLayout();
  const view = stripOf(show);
  if (frame === 'sheet') return <RxStrip view={view} moving={show.moving} docked {...actions} />;
  return (
    <View style={[styles.wrap, { paddingLeft: gutter + markLane, paddingRight: gutter }]}>
      <View style={{ width: Math.min(contentWidth, READER_ASIDES.rxDock), maxWidth: '100%' }}>
        {frame === 'dock' ? <RxStrip view={view} moving={show.moving} docked={false} {...actions} /> : <RxStripWide view={view} moving={show.moving} {...actions} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({ wrap: { alignItems: 'center', paddingTop: 8, paddingBottom: 16 } });
