import { sectionAt } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import { Button, Skeleton } from '@skillrx/ui';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { SaveTarget } from '../saved/model';
import { SectionWords } from '../library/saved/SectionWords';
import { useSavedTopic } from '../library/saved/useSavedTopic';
import type { SearchRow } from './model';

const web = Platform.OS === 'web';

interface Props {
  row: SearchRow;
  onOpen: () => void;
  /** "Save section": the save sheet for this section. */
  onSave: (target: SaveTarget) => void;
}

/**
 * A note result opened beside the results (boards SearchResultsTablet, SearchResultsWeb) or over them on an upright
 * tablet (SearchResultsPortrait): the kicker, the section's name, its words as the live note has them, then Save
 * section beside Open in note. The words scroll; the foot stays in view.
 */
export function SearchOpen({ row, onOpen, onSave }: Props) {
  const read = useSavedTopic(row.slug);
  // Another note's words never stand in for this one's while it loads (review M2).
  const topic = read.topic?.topic.slug === row.slug ? read.topic : null;
  const { failed, retry } = read;
  const section = topic && row.block ? sectionAt(topic.blocks, row.block, topic.topic.title) : null;
  const target: SaveTarget | null = section && row.block ? { topic: { slug: row.slug, title: row.topicTitle }, block: row.block, section } : null;
  return (
    <View style={styles.root} {...(web ? { role: 'region' as const, 'aria-label': 'The chosen result' } : null)}>
      {/* The section is shown whole, so it is named as one until the pane opens at the passage (design M2). */}
      <Text style={styles.kicker}>{`Section · ${row.topicTitle}`}</Text>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.body}>
        <Text accessibilityRole="header" aria-level={2} style={styles.title} {...(web ? { 'aria-live': 'polite' as const } : null)}>
          {section?.title || row.title || row.topicTitle}
        </Text>
        {topic ? (
          section ? (
            <SectionWords key={`${row.slug}:${section.id}`} blocks={topic.blocks} anchor={section.id} />
          ) : (
            <Text style={styles.muted}>This part of the note has changed. Open the note to read it.</Text>
          )
        ) : failed ? (
          <View style={styles.quiet}>
            <Text style={styles.muted}>Couldn’t load the note’s words just now.</Text>
            <Button variant="link" label="Try again" onPress={retry} />
          </View>
        ) : (
          <Skeleton bones={[{ h: 14, w: '90%' }, { h: 14, w: '80%' }, { h: 14, w: '60%' }]} label="Loading the note’s words" gap={space.sm} />
        )}
      </ScrollView>
      <View style={styles.pair}>
        <Button variant="secondary" compact label="Save section" disabled={!target} onPress={() => target && onSave(target)} style={styles.half} />
        <Button compact label="Open in note" onPress={onOpen} style={styles.half} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: space.md, flexShrink: 1, minHeight: 0 },
  scroll: { flexGrow: 0, flexShrink: 1, minHeight: 0 },
  body: { gap: space.md },
  kicker: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  title: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink },
  quiet: { gap: space.xs },
  muted: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.textSecondary },
  pair: { flexDirection: 'row', gap: space.md, paddingTop: space.md },
  half: { flex: 1 },
});
