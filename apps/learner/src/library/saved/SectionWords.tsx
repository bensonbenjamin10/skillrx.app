import type { TopicRead } from '@skillrx/contracts';
import { space } from '@skillrx/tokens';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Callout } from '../../reader/blocks/Callout';
import { Heading } from '../../reader/blocks/Heading';
import { ListView } from '../../reader/blocks/ListView';
import { Prose } from '../../reader/blocks/Prose';
import { TableView } from '../../reader/blocks/TableView';
import { sectionBlocks } from './sectionBlocks';

type Block = TopicRead['blocks'][number];

function blockOf(b: Block): ReactNode {
  switch (b.type) {
    case 'heading':
      return <Heading block={b} pageRef={null} />;
    case 'text':
      return <Prose spans={b.content} pageRef={null} />;
    case 'pearl':
    case 'trap':
    case 'india':
    case 'mnemonic':
      return <Callout block={b} pageRef={null} />;
    case 'list':
    case 'summary':
      return <ListView block={b} pageRef={null} />;
    case 'table':
      return <TableView block={b} pageRef={null} />;
    default:
      // Pictures, video, lessons, cases and checks wait in the note, one tap away ("Open in note").
      return null;
  }
}

/**
 * A section's own words as the live note has them, in the note's type (Library › Saved, Search's preview): the blocks
 * after its level-1 heading (`anchor`; '' for the note's opening) up to the next one. Nothing when none can be drawn here.
 */
export function SectionWords({ blocks, anchor }: { blocks: readonly Block[]; anchor: string }) {
  const shown = sectionBlocks(blocks, anchor)
    .map((b) => ({ b, view: blockOf(b) }))
    .filter((x) => x.view !== null);
  return shown.length ? (
    <View style={styles.blocks}>
      {shown.map(({ b, view }) => (
        <View key={b.id}>{view}</View>
      ))}
    </View>
  ) : null;
}

const styles = StyleSheet.create({ blocks: { gap: space.md } });
