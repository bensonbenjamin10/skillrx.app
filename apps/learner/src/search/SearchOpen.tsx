import { sectionAt } from '@skillrx/contracts';
import { color, font, readerTheme, space, type } from '@skillrx/tokens';
import { Button, Skeleton } from '@skillrx/ui';
import { useLayoutEffect, useMemo, useRef, type ComponentRef } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { FindWordsContext, findRanges, findTerms } from '../reader/blocks/findWords';
import { markedHere, sectionBlocks } from '../library/saved/sectionBlocks';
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
  const sectionId = section?.id ?? null;
  // Counted as Rich marks them: the drawn blocks' words, each rich text whole (review M3).
  const found = useMemo(
    () => (topic && sectionId !== null ? wordsOf(sectionBlocks(topic.blocks, sectionId).filter(markedHere)).reduce((n, t) => n + findRanges(t, terms).length, 0) : 0),
    [topic, sectionId, terms],
  );
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  // Opens at the passage the row shows (design M2): the words' place under the title plus the block's place in them,
  // whichever arrives last. Once she has had a moment with it, a later layout no longer moves her (review M5).
  const place = useRef<{ top: number | null; at: number | null; since: number }>({ top: null, at: null, since: 0 });
  const go = () => {
    const p = place.current;
    if (p.top === null || p.at === null || Date.now() - p.since > 1200) return;
    scroll.current?.scrollTo({ y: p.at > 0 ? p.top + p.at : 0, animated: false });
  };
  // A new row starts from nothing, before its words lay out (reset in the render, ahead of any layout).
  const was = useRef<string | null>(null);
  if (was.current !== row.key) {
    was.current = row.key;
    place.current = { top: null, at: null, since: Date.now() };
  }
  useLayoutEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [row.key]);
  const target: SaveTarget | null = section && row.block ? { topic: { slug: row.slug, title: row.topicTitle }, block: row.block, section } : null;
  return (
    <View style={styles.root} {...(web ? { role: 'region' as const, 'aria-label': 'The chosen result' } : null)}>
      <Text style={styles.kicker}>{`Section · ${row.topicTitle}${found ? ` · ${found} ${found === 1 ? 'match' : 'matches'}` : ''}`}</Text>
      {/* The head names the section and stays; the words scroll under it (design pass on PR 153, reading 1). */}
      <Text accessibilityRole="header" aria-level={2} style={styles.title} {...(web ? { 'aria-live': 'polite' as const } : null)}>
        {section?.title || row.title || row.topicTitle}
      </Text>
      <View style={styles.scroll}>
      <ScrollView ref={scroll} style={styles.scroll} contentContainerStyle={styles.body}>
        {topic ? (
          section ? (
            // A row chosen in the same section (the keys) draws afresh, so its passage is measured again (design F1).
            <View
              key={row.key}
              onLayout={(e) => {
                place.current.top = e.nativeEvent.layout.y;
                go();
              }}
            >
              <FindWordsContext.Provider value={terms}>
                <SectionWords
                  key={`${row.slug}:${section.id}`}
                  blocks={topic.blocks}
                  anchor={section.id}
                  at={row.block}
                  onAt={(y) => {
                    place.current.at = y;
                    go();
                  }}
                />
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
  body: { gap: space.md, paddingBottom: 24 },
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
