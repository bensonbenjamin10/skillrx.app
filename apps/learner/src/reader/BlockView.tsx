import type { Block, BlockMark } from '@skillrx/contracts';
import { useReaderLayout } from '@skillrx/ui';
import { useRef, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { AlgorithmView } from './blocks/AlgorithmView';
import { edgeShift, markInBox } from './blocks/boxEdge';
import { Callout } from './blocks/Callout';
import { LitBlock } from './concepts/LitBlock';
import { PEN_ON } from './ink/flag';
import { InkCards } from './ink/InkCards';
import { InkLayer } from './ink/InkLayer';
import { MarginInk } from './ink/MarginInk';
import { INK_LAYER_ELSEWHERE } from './ink/plan';
import { useNoteScale } from './textSize';
import { useNotePlaces } from './notes/NotePlaces';
import { SectionNoteCard } from './notes/SectionNoteCard';
import { CaseView } from './blocks/CaseView';
import { Heading } from './blocks/Heading';
import { LessonView } from './blocks/lesson/LessonView';
import { ListView } from './blocks/ListView';
import { MarginMark } from './blocks/MarginMark';
import { ImageView } from './blocks/media/ImageView';
import { LabelledImageView } from './blocks/media/LabelledImageView';
import { VideoView } from './blocks/media/video/VideoView';
import { Prose } from './blocks/Prose';
import { EDGE_NUMBER, LANE_NUMBER, markDrop, ringFoot } from './rx/lane';
import { TAB } from './rx/noteMarks';
import { BLOCK_SPACE, RING_LINE, ringOfBlock } from './rx/ring';
import { RxBlockRing } from './rx/RxBlockRing';
import { RxLaneNumbers } from './rx/RxLaneNumbers';
import { useRingLit, useRings } from './rx/select';
import { RxLaneContext, useLane } from './rx/useLane';
import type { ViewNode } from './useReaderActions';
import { TableView } from './blocks/TableView';

interface Props {
  block: Block;
  /** "H21 p.134", from the trust line's book and the block's page. */
  pageRef: string | null;
  mark: BlockMark['mark'] | undefined;
  /** Renders one of the topic's questions as a quick check (a question block, a case step). */
  question: (questionId: string) => ReactNode;
  /** The block's height, its spacing included (heights stay current on the web; positions do not). */
  onLayout: (id: string, height: number) => void;
}

/**
 * One block of the note, in reading order, with its margin mark. Every block type in the content schema renders here.
 * On a phone a block with an edge runs into the mark lane, margin to margin, and a box that opens with a label line
 * carries its mark in that line (board ReaderLayout, rules 1 and 2; `boxEdge`). The numbers of Rx's marks on the
 * block's words stand beside it (`useLane`): in the lane, with the reader's own mark under a number that has its place,
 * or on the left edge of a box that fills the lane, under the numbers of the box's own ring.
 */
export function BlockView({ block: b, pageRef, mark, question, onLayout }: Props) {
  // Rx's number stands where the margin mark is: the mark steps aside while the block's ring is lit.
  const ringed = useRingLit(b.id);
  const lane = useReaderLayout().markLane;
  const shift = edgeShift(b.type, lane);
  const inBox = markInBox(b.type, lane);
  const ref = useRef<ViewNode | null>(null);
  const size = shift ? EDGE_NUMBER : LANE_NUMBER;
  // On a box's edge the numbers of its ring come first, and the word marks' numbers under them.
  const ring = useRings(b.id).filter((m) => m.n !== TAB).length;
  const scale = useNoteScale();
  const rx = useLane(ref, size, shift && ring ? ringFoot(ringOfBlock(b.type, scale, true), ring, RING_LINE) : -Infinity);
  // Her typed notes stand at the end of their section, inside the block measured, so the note's positions count them (R1-158).
  const notes = useNotePlaces();
  // Her handwriting (R1-166), pen on only: over the words where it was written at this frame (the layer is the block's
  // ink origin; a table's and a picture's are their own), and the cards after them (`InkCards`).
  const inkHere = PEN_ON && !INK_LAYER_ELSEWHERE.has(b.type);
  return (
    <RxLaneContext.Provider value={rx.lane}>
      <View
        ref={ref}
        collapsable={false}
        style={styles.block}
        onLayout={(e) => {
          onLayout(b.id, e.nativeEvent.layout.height);
          rx.measure();
        }}
      >
        <MarginMark mark={ringed || inBox ? undefined : mark} drop={shift ? 0 : markDrop(rx.numbers, size)} />
        {/* Its own view, so Rx's ring is drawn round the block itself, clear of the space under it. */}
        <View style={shift ? { marginLeft: -shift } : null}>
          <LitBlock id={b.id}>{render(b, pageRef, question, inBox ? mark : undefined)}</LitBlock>
          <RxBlockRing block={b} />
          {inkHere ? <InkLayer block={b.id} space="px" /> : null}
        </View>
        <RxLaneNumbers numbers={rx.numbers} edge={shift} />
        {PEN_ON ? <InkCards block={b.id} /> : null}
        <SectionNoteCard notes={notes?.after.get(b.id)} spaced />
        {/* Her margin notes beside the block, over its whole view: its row in the column (R1-174). No `overflow: 'hidden'`
            on this view or any view above it up to the ScrollView: the notes and their tabs stand outside it, in the margin
            (R1-174 review L1; the tab's touch outside the row is on R1-171's device list). */}
        {PEN_ON ? <MarginInk block={b.id} /> : null}
      </View>
    </RxLaneContext.Provider>
  );
}

function render(b: Block, pageRef: string | null, question: (id: string) => ReactNode, mark: BlockMark['mark'] | undefined): ReactNode {
  switch (b.type) {
    case 'heading':
      return <Heading block={b} pageRef={pageRef} />;
    case 'text':
      return <Prose spans={b.content} pageRef={pageRef} anchor={{ block: b.id }} />;
    case 'pearl':
    case 'trap':
    case 'india':
    case 'mnemonic':
      return <Callout block={b} pageRef={pageRef} mark={mark} />;
    case 'table':
      return <TableView block={b} pageRef={pageRef} />;
    case 'list':
    case 'summary':
      return <ListView block={b} pageRef={pageRef} mark={mark} />;
    case 'case':
      return <CaseView block={b} pageRef={pageRef} question={question} mark={mark} />;
    case 'algorithm':
      return <AlgorithmView block={b} pageRef={pageRef} mark={mark} />;
    case 'question':
      return question(b.questionId);
    case 'image':
      return <ImageView block={b} pageRef={pageRef} />;
    case 'labelled-image':
      return <LabelledImageView block={b} pageRef={pageRef} />;
    case 'video':
      return <VideoView block={b} pageRef={pageRef} />;
    case 'active-lesson':
      return <LessonView block={b} pageRef={pageRef} />;
    // A media slot is a draft's plan and never reaches a reader.
    case 'media-slot':
      return null;
  }
}

// Padding, not margin, so each block's measured height includes the space after it.
const styles = StyleSheet.create({ block: { position: 'relative', paddingBottom: BLOCK_SPACE } });
