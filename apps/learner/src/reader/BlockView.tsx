import type { Block, BlockMark } from '@skillrx/contracts';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { AlgorithmView } from './blocks/AlgorithmView';
import { Callout } from './blocks/Callout';
import { CaseView } from './blocks/CaseView';
import { Heading } from './blocks/Heading';
import { LessonView } from './blocks/lesson/LessonView';
import { ListView } from './blocks/ListView';
import { MarginMark } from './blocks/MarginMark';
import { ImageView } from './blocks/media/ImageView';
import { LabelledImageView } from './blocks/media/LabelledImageView';
import { VideoView } from './blocks/media/video/VideoView';
import { Prose } from './blocks/Prose';
import { BLOCK_SPACE } from './rx/ring';
import { RxBlockRing } from './rx/RxBlockRing';
import { useRingLit } from './rx/select';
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

/** One block of the note, in reading order, with its margin mark. Every block type in the content schema renders here. */
export function BlockView({ block: b, pageRef, mark, question, onLayout }: Props) {
  // Rx's number stands where the margin mark is: the mark steps aside while the block's ring is lit.
  const ringed = useRingLit(b.id);
  return (
    <View style={styles.block} onLayout={(e) => onLayout(b.id, e.nativeEvent.layout.height)}>
      <MarginMark mark={ringed ? undefined : mark} />
      {/* Its own view, so Rx's ring is drawn round the block itself, clear of the space under it. */}
      <View>
        {render(b, pageRef, question)}
        <RxBlockRing block={b} />
      </View>
    </View>
  );
}

function render(b: Block, pageRef: string | null, question: (id: string) => ReactNode): ReactNode {
  switch (b.type) {
    case 'heading':
      return <Heading block={b} pageRef={pageRef} />;
    case 'text':
      return <Prose spans={b.content} pageRef={pageRef} anchor={{ block: b.id }} />;
    case 'pearl':
    case 'trap':
    case 'india':
    case 'mnemonic':
      return <Callout block={b} pageRef={pageRef} />;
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
