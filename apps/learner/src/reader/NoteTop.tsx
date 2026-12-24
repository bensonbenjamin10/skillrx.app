import type { TopicRead } from '@skillrx/contracts';
import { font, type } from '@skillrx/tokens';
import type { ReactNode } from 'react';
import { useReaderLayout } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { useNotePlaces } from './notes/NotePlaces';
import { SectionNoteCard } from './notes/SectionNoteCard';
import { useReaderTheme } from './theme';
import { TrustLineView } from './TrustLineView';
import { WarmupStrip } from './WarmupStrip';

interface Props {
  title: string;
  trust: TopicRead['trust'];
  /** The section list stands beside the note and carries the trust line itself. */
  listBeside: boolean;
  /** The warm-up, or null when nothing of the note is open today. */
  warmup: Parameters<typeof WarmupStrip>[0] | null;
  /** The column's start is measured as this view's height. */
  onHeight: (height: number) => void;
  /** "Resume listening from <section>" (R1-162), or null. */
  resume?: ReactNode;
}

/**
 * The note's head (canon 07): its title, the trust line unless the section list carries it, and the optional warm-up.
 * When the note opens with a heading, her typed notes on the part before it stand at the head's foot (R1-158).
 */
export function NoteTop({ title, trust, listBeside, warmup, onHeight, resume }: Props) {
  const t = useReaderTheme();
  const wide = useReaderLayout().layoutClass !== 'phone';
  const top = useNotePlaces()?.top;
  return (
    <View style={styles.top} onLayout={(e) => onHeight(e.nativeEvent.layout.height)}>
      <Text accessibilityRole="header" style={[styles.title, wide && styles.wide, { color: t.ink }]}>{title}</Text>
      {listBeside ? null : <TrustLineView trust={trust} />}
      {resume}
      {warmup ? <WarmupStrip {...warmup} /> : null}
      <SectionNoteCard notes={top} />
    </View>
  );
}

const styles = StyleSheet.create({
  // Padding, not margin: the column's start is measured as this view's height.
  top: { paddingTop: 18, gap: 8, paddingBottom: 10 },
  title: { fontFamily: font.heading, fontSize: type.noteTitle.size, lineHeight: type.noteTitle.line, letterSpacing: -0.7 },
  wide: { fontSize: type.openTitle.size, lineHeight: type.openTitle.line, letterSpacing: -0.9 },
});
