import type { UpdateBlock } from '@skillrx/contracts';
import { font, readerTheme, updateType } from '@skillrx/tokens';
import type { UpdatesLayout } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { PictureFrame } from '../../reader/blocks/media/PictureFrame';
import { SceneView } from '../drawing/SceneView';
import { ChartFigure } from './ChartFigure';
import { CheckCard } from './CheckCard';
import { CompareTable } from './CompareTable';
import { FilmFigure } from './FilmFigure';
import { NumberCard } from './NumberCard';
import { Prose } from './Prose';
import { StepFigure } from './StepFigure';

const t = readerTheme.paper;

/** The parts of an update in reading order, in the layout's column. */
export function Blocks({ blocks, layout }: { blocks: readonly UpdateBlock[]; layout: UpdatesLayout['article'] }) {
  const { width } = layout;
  return blocks.map((b) => {
    switch (b.type) {
      case 'heading':
        return <Prose key={b.id} heading={b.text} />;
      case 'para':
        return <Prose key={b.id} text={b.text} />;
      case 'list':
        return <Prose key={b.id} items={b.items} />;
      case 'table':
        return <CompareTable key={b.id} block={b} wide={layout.wide} />;
      case 'animation':
        return <StepFigure key={b.id} block={b} width={width} />;
      case 'film':
        return <FilmFigure key={b.id} block={b} width={width} height={layout.film} />;
      case 'number':
        return <NumberCard key={b.id} block={b} />;
      case 'chart':
        return <ChartFigure key={b.id} block={b} />;
      case 'check':
        return <CheckCard key={b.id} block={b} />;
      case 'drawing':
        return (
          <View key={b.id} style={styles.card}>
            <SceneView scene={b.scene} width={width - 2} height={Math.round(((width - 2) * b.scene.h) / b.scene.w)} />
            {b.caption ? <Text style={[styles.caption, styles.inside]}>{b.caption}</Text> : null}
          </View>
        );
      case 'picture':
        return (
          <View key={b.id}>
            <PictureFrame asset={b.asset} alt={b.alt} width={width} maxHeight={width} />
            <Text style={styles.caption}>{`${b.caption} ${b.credit}`}</Text>
          </View>
        );
    }
  });
}

const styles = StyleSheet.create({
  card: { backgroundColor: t.surface, borderColor: t.border, borderWidth: 1, borderRadius: 16, overflow: 'hidden' },
  caption: { paddingTop: 8, fontFamily: font.ui, fontSize: updateType.meta.size, lineHeight: updateType.meta.line, color: t.muted },
  inside: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 14 },
});
