import type { Block, BlockMark } from '@skillrx/contracts';
import { useRef, type ReactNode } from 'react';
import { Beside } from './Beside';
import { View } from 'react-native';
import { AlgorithmView } from './blocks/AlgorithmView';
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
import { LANE_NUMBER, markDrop, ringFoot } from './rx/lane';
import { TAB } from './rx/noteMarks';
import { RING_LINE, ringOfBlock, spaceUnder } from './rx/ring';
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
  question: (questionId: string, ring?: ReactNode) => ReactNode;
  /** The block's height, its spacing included (heights stay current on the web; positions do not). */
  onLayout: (id: string, height: number) => void;
  /** The type of the block after it in the text: how far off that one stands (`spaceUnder`). */
  next?: Block['type'];
  /** The mnemonic that stands in the margin beside this block (`besideBlocks`), drawn by a `BlockView` of its own. */
  aside?: { view: ReactNode; id: string; holds: boolean };
  /** This block stands in the margin beside another: it has no height in the note, and her pen's marks there are the other's. */
  inMargin?: boolean;
}

/**
 * One block of the note, in reading order, with its margin mark. Every block type in the content schema renders here.
 * The numbers of Rx's marks on the block's words stand beside it (`useLane`), under the numbers of the block's own ring,
 * and the reader's own mark steps down under a number that has its place.
 */
export function BlockView({ block: b, pageRef, mark, question, onLayout, next, aside, inMargin = false }: Props) {
  // Rx's number stands where the margin mark is: the mark steps aside while the block's ring is lit.
  const ringed = useRingLit(b.id);
  const ref = useRef<ViewNode | null>(null);
  // The numbers of a box's ring come first, and the word marks' numbers under them.
  const ring = useRings(b.id).filter((m) => m.n !== TAB).length;
  const scale = useNoteScale();
  const rx = useLane(ref, LANE_NUMBER, ringFoot(ringOfBlock(b.type, scale), ring, RING_LINE));
  // Her typed notes stand at the end of their section, inside the block measured, so the note's positions count them (R1-158).
  const notes = useNotePlaces();
  // Her handwriting (R1-166), pen on only: over the words where it was written at this frame (the layer is the block's
  // ink origin; a table's and a picture's are their own), and the cards after them (`InkCards`).
  const inkHere = PEN_ON && !inMargin && !INK_LAYER_ELSEWHERE.has(b.type);
  return (
    <RxLaneContext.Provider value={rx.lane}>
      <View
        ref={ref}
        collapsable={false}
        // Padding, not margin, so the block's measured height includes the space after it.
        style={inMargin ? null : { paddingBottom: spaceUnder(b.type, next) }}
        onLayout={(e) => {
          onLayout(b.id, inMargin ? 0 : e.nativeEvent.layout.height);
          rx.measure();
        }}
      >
        <MarginMark mark={ringed ? undefined : mark} drop={markDrop(rx.numbers, LANE_NUMBER)} />
        {/* Its own view, so Rx's ring is drawn round the block itself, clear of the space under it. */}
        <Beside aside={aside?.view} holds={aside?.holds}>
          <LitBlock id={b.id}>{render(b, pageRef, question, inMargin)}</LitBlock>
          {b.type === 'question' ? null : <RxBlockRing block={b} />}
          {inkHere ? <InkLayer block={b.id} space="px" /> : null}
        </Beside>
        <RxLaneNumbers numbers={rx.numbers} />
        {PEN_ON && !inMargin ? <InkCards block={b.id} /> : null}
        {inMargin ? null : <SectionNoteCard notes={notes?.after.get(b.id)} spaced />}
        {aside && PEN_ON ? <InkCards block={aside.id} /> : null}
        {aside ? <SectionNoteCard notes={notes?.after.get(aside.id)} spaced /> : null}
        {/* Her margin notes beside the block, over its whole view: its row in the column (R1-174). No `overflow: 'hidden'`
            on this view or any view above it up to the ScrollView: the notes and their tabs stand outside it, in the margin
            (R1-174 review L1; the tab's touch outside the row is on R1-171's device list). */}
        {PEN_ON && !inMargin ? <MarginInk block={b.id} /> : null}
      </View>
    </RxLaneContext.Provider>
  );
}

function render(b: Block, pageRef: string | null, question: Props['question'], inMargin: boolean): ReactNode {
  switch (b.type) {
    case 'heading':
      return <Heading block={b} pageRef={pageRef} />;
    case 'text':
      return <Prose spans={b.content} pageRef={pageRef} anchor={{ block: b.id }} />;
    case 'pearl':
    case 'trap':
    case 'india':
    case 'mnemonic':
      return <Callout block={b} pageRef={pageRef} inMargin={inMargin} />;
    case 'table':
      return <TableView block={b} pageRef={pageRef} />;
    case 'list':
    case 'summary':
      return <ListView block={b} pageRef={pageRef} />;
    case 'case':
      return <CaseView block={b} pageRef={pageRef} question={question} />;
    case 'algorithm':
      return <AlgorithmView block={b} pageRef={pageRef} />;
    case 'question':
      return question(b.questionId, <RxBlockRing block={b} />);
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
