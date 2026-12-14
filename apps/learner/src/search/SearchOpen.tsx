import { sectionAt } from '@skillrx/contracts';
import { color, font, readerTheme, space, type } from '@skillrx/tokens';
import { Button, Skeleton } from '@skillrx/ui';
import { useMemo, useRef, type ComponentRef } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { FindWordsContext, findRanges, findTerms } from '../reader/blocks/findWords';
import { sectionBlocks } from '../library/saved/sectionBlocks';
import type { SaveTarget } from '../saved/model';
import { SectionWords } from '../library/saved/SectionWords';
import { useSavedTopic } from '../library/saved/useSavedTopic';
import { wordsOf, type SearchRow } from './model';

const web = Platform.OS === 'web';
/** The fade above the foot: steps of the page's colour, strongest at the foot. */
const FADE = [0.15, 0.35, 0.6, 0.85] as const;

interface Props {
  row: SearchRow;
  /** Her searched words: found in the section on the yellow, counted in the kicker. */
  words: string;
  onOpen: () => void;
  /** "Save section": the save sheet for this section. */
  onSave: (target: SaveTarget) => void;
  /** This section is saved already: the button reads "Saved" with the tick, as the reader's pill does (design M1). */
  isSaved: (target: SaveTarget) => boolean;
}

/**
 * A note result opened beside the results (boards SearchResultsTablet, SearchResultsWeb) or over them on an upright
 * tablet (SearchResultsPortrait): the kicker, the section's name, its words as the live note has them, then Save
 * section beside Open in note. The words scroll; the foot stays in view.
 */
export function SearchOpen({ row, words, onOpen, onSave, isSaved }: Props) {
  const read = useSavedTopic(row.slug);
  // Another note's words never stand in for this one's while it loads (review M2).
  const topic = read.topic?.topic.slug === row.slug ? read.topic : null;
  const { failed, retry } = read;
  const section = topic && row.block ? sectionAt(topic.blocks, row.block, topic.topic.title) : null;
  const terms = useMemo(() => findTerms(words), [words]);
  const found = useMemo(() => (topic && section ? wordsOf(sectionBlocks(topic.blocks, section.id)).reduce((n, t) => n + findRanges(t, terms).length, 0) : 0), [topic, section, terms]);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  // Opens at the passage the row shows (design M2): its block's place in the words, below the title.
  const top = useRef(0);
  const target: SaveTarget | null = section && row.block ? { topic: { slug: row.slug, title: row.topicTitle }, block: row.block, section } : null;
  return (
    <View style={styles.root} {...(web ? { role: 'region' as const, 'aria-label': 'The chosen result' } : null)}>
      <Text style={styles.kicker}>{`Section · ${row.topicTitle}${found ? ` · ${found} ${found === 1 ? 'match' : 'matches'}` : ''}`}</Text>
      <View style={styles.scroll}>
      <ScrollView ref={scroll} style={styles.scroll} contentContainerStyle={styles.body}>
        <Text accessibilityRole="header" aria-level={2} style={styles.title} {...(web ? { 'aria-live': 'polite' as const } : null)}>
          {section?.title || row.title || row.topicTitle}
        </Text>
        {topic ? (
          section ? (
            <View onLayout={(e) => (top.current = e.nativeEvent.layout.y)}>
              <FindWordsContext.Provider value={terms}>
                <SectionWords key={`${row.slug}:${section.id}`} blocks={topic.blocks} anchor={section.id} at={row.block} onAt={(y) => y > 0 && scroll.current?.scrollTo({ y: Math.max(0, top.current + y - space.lg), animated: false })} />
              </FindWordsContext.Provider>
            </View>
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
        {/* Where the words run on under the foot, they fade into the page (design L4). */}
        <View pointerEvents="none" style={styles.fade}>
          {FADE.map((o) => <View key={o} style={[styles.fadeStep, { opacity: o }]} />)}
        </View>
      </View>
      <View style={styles.pair}>
        {target && isSaved(target) ? (
          <Button variant="secondary" compact label="Saved" icon={<Text style={styles.tick}>✓</Text>} accessibilityLabel="Saved. Change or remove" onPress={() => onSave(target)} style={styles.half} />
        ) : (
          <Button variant="secondary" compact label="Save section" disabled={!target} onPress={() => target && onSave(target)} style={styles.half} />
        )}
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
  fade: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  fadeStep: { height: 6, backgroundColor: readerTheme.paper.page },
  pair: { flexDirection: 'row', gap: space.md, paddingTop: space.md },
  half: { flex: 1 },
  tick: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: color.teal },
});
