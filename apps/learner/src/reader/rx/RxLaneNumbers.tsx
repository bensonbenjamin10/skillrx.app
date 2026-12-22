import { useReaderLayout } from '@skillrx/ui';
import { useContext } from 'react';
import { StyleSheet, View } from 'react-native';
import { besideWords, LANE_NUMBER, type LaneNumber } from './lane';
import { RxNumber } from './RxNumber';
import { RxSelectContext } from './select';

/**
 * The numbers of Rx's marks on words in one block, beside the note (board ReaderLayout, rule 2): in the gutter, level
 * with the first marked line. Solid on the step Rx is on, an outline otherwise; a tap makes it the step Rx shows, and it
 * is read out with the words it marks. The last child of the block's view.
 */
export function RxLaneNumbers({ numbers }: { numbers: readonly LaneNumber[] }) {
  const c = useContext(RxSelectContext);
  const left = besideWords(useReaderLayout().gutter, LANE_NUMBER, 21);
  return numbers.map((m) => {
    // Lit as its words are (`marksOn`): the step Rx is on, or every mark before the walk starts.
    const on = !c || c.lit === null || c.lit === m.n;
    return (
      <View key={m.n} pointerEvents="box-none" style={[styles.lane, { top: m.top, left }]}>
        <RxNumber n={m.n} hollow={!on} still small onPress={c ? () => c.onMark(m.n) : undefined} label={`Rx’s mark ${m.n}, “${m.words}”: show this step`} />
      </View>
    );
  });
}

const styles = StyleSheet.create({ lane: { position: 'absolute' } });
