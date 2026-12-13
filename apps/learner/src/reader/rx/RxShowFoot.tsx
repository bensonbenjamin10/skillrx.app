import { READER_ASIDES, useReaderLayout } from '@skillrx/ui';
import { useEffect } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { focusIn, watchEscape } from './domSelection';
import { RxStrip, type StripActions } from './RxStrip';
import { RxStripWide } from './RxStripWide';
import { RX_STRIP_ID, stripOf, type Show } from './showMe';

const WEB = Platform.OS === 'web';
/** The strip takes the keyboard only by script, and shows no ring for it. */
const HOLD = WEB ? ({ nativeID: RX_STRIP_ID, tabIndex: -1, role: 'group', 'aria-label': 'Rx is showing you', style: { outlineStyle: 'none' } } as object) : null;

interface Props extends StripActions {
  show: Show;
  /** Where Ask Rx is drawn here: it decides the strip's shape (the same words and buttons at every size). */
  frame: 'sheet' | 'panel' | 'dock';
}

/**
 * Rx's strip under the note, in the column's own flow, never over the text (boards Rx2ShowPhone, Rx2ShowPortrait,
 * Rx2ShowTablet): docked full-bleed on a phone; on a tablet and the web a card as wide as the reading column, at most
 * the docked card's width, lined up with the column. On the web: when the walk starts and the answer goes away (a
 * phone's sheet, the docked card), the keyboard is put on the strip, so Tab goes on to Stop; Esc inside it is Stop.
 */
export function RxShowFoot({ show, frame, ...actions }: Props) {
  const { gutter, markLane, contentWidth } = useReaderLayout();
  const view = stripOf(show);
  const { onStop } = actions;
  useEffect(() => (WEB ? watchEscape(RX_STRIP_ID, onStop) : undefined), [onStop]);
  const answerAway = frame !== 'panel' && view.walking;
  useEffect(() => {
    if (WEB && answerAway) focusIn(RX_STRIP_ID);
  }, [answerAway]);
  if (frame === 'sheet')
    return (
      <View {...HOLD}>
        <RxStrip view={view} moving={show.moving} docked {...actions} />
      </View>
    );
  return (
    <View style={[styles.wrap, { paddingLeft: gutter + markLane, paddingRight: gutter }]}>
      <View {...HOLD} style={[{ width: Math.min(contentWidth, READER_ASIDES.rxDock), maxWidth: '100%' }, WEB ? styles.noRing : null]}>
        {frame === 'dock' ? <RxStrip view={view} moving={show.moving} docked={false} {...actions} /> : <RxStripWide view={view} moving={show.moving} {...actions} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({ wrap: { alignItems: 'center', paddingTop: 8, paddingBottom: 16 }, noRing: { outlineStyle: 'none' } as object });
