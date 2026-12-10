import type { Block, BlockMark } from '@skillrx/contracts';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { AlgorithmView } from './blocks/AlgorithmView';
import { Callout } from './blocks/Callout';
import { CaseView } from './blocks/CaseView';
import { FigureView } from './blocks/FigureView';
import { Heading } from './blocks/Heading';
import { ListView } from './blocks/ListView';
import { MarginMark } from './blocks/MarginMark';
import { Prose } from './blocks/Prose';
import { TableView } from './blocks/TableView';

interface Props {
  block: Block;
  /** "H21 p.134", from the trust line's book and the block's page. */
  pageRef: string | null;
  mark: BlockMark['mark'] | undefined;
  /** A level-1 heading's section number. */
  section?: number;
  /** Renders one of the topic's questions as a quick check (a question block, a case step). */
  question: (questionId: string) => ReactNode;
  /** The block's height, its spacing included (heights stay current on the web; positions do not). */
  onLayout: (id: string, height: number) => void;
}

/** One block of the note, in reading order, with its margin mark. Every block type in the content schema renders here. */
export function BlockView({ block: b, pageRef, mark, section, question, onLayout }: Props) {
  return (
    <View style={styles.block} onLayout={(e) => onLayout(b.id, e.nativeEvent.layout.height)}>
      <MarginMark mark={mark} />
      {render(b, pageRef, question, section)}
    </View>
  );
}

function render(b: Block, pageRef: string | null, question: (id: string) => ReactNode, section?: number): ReactNode {
  switch (b.type) {
    case 'heading':
      return <Heading block={b} pageRef={pageRef} number={section} />;
    case 'text':
      return <Prose spans={b.content} pageRef={pageRef} />;
    case 'pearl':
    case 'trap':
    case 'india':
    case 'mnemonic':
      return <Callout block={b} pageRef={pageRef} />;
    case 'table':
      return <TableView block={b} pageRef={pageRef} />;
    case 'figure':
      return <FigureView block={b} pageRef={pageRef} />;
    case 'list':
    case 'summary':
      return <ListView block={b} pageRef={pageRef} />;
    case 'case':
      return <CaseView block={b} pageRef={pageRef} question={question} />;
    case 'algorithm':
      return <AlgorithmView block={b} pageRef={pageRef} />;
    case 'question':
      return question(b.questionId);
  }
}

// Padding, not margin, so each block's measured height includes the space after it.
const styles = StyleSheet.create({ block: { position: 'relative', paddingBottom: 14 } });
