import { useContext } from 'react';
import { StyleSheet, View } from 'react-native';
import { useReaderTheme } from '../theme';
import { EDGE_NUMBER, type LaneNumber } from './lane';
import { RxNumber } from './RxNumber';
import { RxSelectContext } from './select';

/** In the lane a number stands where the reader's own dot does (`MarginMark`), 21 left of the words. */
const LANE_LEFT = -21;

/**
 * The numbers of Rx's marks on words in one block, beside the note (board ReaderLayout, rule 2): in the mark lane,
 * level with the first marked line; or, where the block is a box that fills the lane (a phone; `edge` is how far the
 * box reaches left of the words), centred on the box's left edge, in 2 px of the page's colour as on a ring. Solid on
 * the step Rx is on, an outline otherwise; a tap makes it the step Rx shows, and it is read out with the words it
 * marks. The last child of the block's view.
 */
export function RxLaneNumbers({ numbers, edge }: { numbers: readonly LaneNumber[]; edge: number }) {
  const t = useReaderTheme();
  const c = useContext(RxSelectContext);
  return numbers.map((m) => {
    // Lit as its words are (`marksOn`): the step Rx is on, or every mark before the walk starts.
    const on = !c || c.lit === null || c.lit === m.n;
    const number = <RxNumber n={m.n} hollow={!on} still small={edge === 0} onPress={c ? () => c.onMark(m.n) : undefined} label={`Rx’s mark ${m.n}, “${m.words}”: show this step`} />;
    return edge > 0 ? (
      <View key={m.n} pointerEvents="box-none" style={[styles.edge, { top: m.top, left: -edge - EDGE_NUMBER / 2, backgroundColor: t.page }]}>
        {number}
      </View>
    ) : (
      <View key={m.n} pointerEvents="box-none" style={[styles.lane, { top: m.top }]}>
        {number}
      </View>
    );
  });
}

const styles = StyleSheet.create({
  lane: { position: 'absolute', left: LANE_LEFT },
  edge: { position: 'absolute', width: EDGE_NUMBER, height: EDGE_NUMBER, borderRadius: EDGE_NUMBER / 2, alignItems: 'center', justifyContent: 'center' },
});
