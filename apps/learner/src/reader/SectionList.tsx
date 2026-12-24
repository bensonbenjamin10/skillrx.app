import type { TopicRead } from '@skillrx/contracts';
import { font, type } from '@skillrx/tokens';
import { useReaderLayout } from '@skillrx/ui';
import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { ContentsDoor } from './ContentsDoor';
import type { Section } from './model';
import { SectionRow } from './SectionRow';
import { useReaderTheme } from './theme';
import { sourcesOf, trustParts } from './trust';

export interface SectionListProps {
  /** The note's name, the list's head. */
  title: string;
  sections: readonly Section[];
  /** Each section's minutes ahead: what is left of the one she is in. */
  minutes: readonly number[];
  /** The section the doctor is in (-1 before the first). */
  current: number;
  /** How many quick checks the doctor missed in each section. */
  misses: readonly number[];
  trust: TopicRead['trust'];
  onGo: (blockId: string) => void;
  /** To the next block she missed a check on. */
  onMissed: () => void;
  /** The door to My marks, with how many there are. */
  door: { count: number; onOpen: () => void };
  /** "Report an error" where she is reading (R1-270). */
  onReport: () => void;
}

/**
 * The note's contents (boards ReaderPhoneContents, ReaderWeb; ADR-0035): a bottom sheet on a phone, a drawer on a tablet
 * held upright, beside the note where there is room. Every section with a tick once read or its minutes, then the checks
 * she missed, My marks and Sources, which holds the trust line (who reviewed the note, the book, the guidelines), and
 * Report an error. The rows scroll; the doors stay at the foot.
 */
export function SectionList({ title, sections, minutes, current, misses, trust, onGo, onMissed, door, onReport }: SectionListProps) {
  const t = useReaderTheme();
  const { contents, contentsDrawer: drawer, layoutClass } = useReaderLayout();
  const sheet = contents === 'sheet';
  const beside = contents === 'toggle';
  // Sources is closed at the start of every note.
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [height, setHeight] = useState(0);
  const p = trustParts(trust);
  const sources = sourcesOf(trust);
  const missedAll = misses.reduce((n, m) => n + m, 0);
  // The row she is in is kept in view: as she reads on, and whenever the list is laid out again (it comes back beside
  // the note, the drawer opens, Sources takes room from the rows).
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const tops = useRef<number[]>([]);
  const view = useRef({ height: 0, y: 0 });
  const at = useRef(current);
  at.current = current;
  const keep = useCallback((): void => {
    const top = tops.current[at.current];
    const { height, y } = view.current;
    if (top === undefined || height === 0 || (top >= y && top + 80 <= y + height)) return;
    scroll.current?.scrollTo({ y: Math.max(0, top - height / 3), animated: false });
  }, []);
  useEffect(keep, [current, keep]);
  return (
    <View style={sheet ? styles.sheet : [styles.fill, beside ? styles.beside : styles.drawer, beside && layoutClass === 'tablet' && styles.narrow]} onLayout={(e) => setHeight(e.nativeEvent.layout.height)}>
      {/* The drawer has its own title, "Contents". */}
      {drawer ? null : <Text accessibilityRole="header" style={[sheet ? styles.head : styles.headBeside, { color: t.ink }]}>{title}</Text>}
      <ScrollView
        ref={scroll}
        style={sheet ? styles.shrink : null}
        scrollEventThrottle={64}
        onScroll={(e) => void (view.current.y = e.nativeEvent.contentOffset.y)}
        onLayout={(e) => {
          view.current.height = e.nativeEvent.layout.height;
          keep();
        }}
      >
        {sections.map((s, i) => (
          <SectionRow
            key={s.blockId}
            section={s}
            state={i === current ? 'here' : i < current ? 'read' : 'ahead'}
            minutes={minutes[i] ?? 0}
            misses={misses[i] ?? 0}
            beside={beside}
            onGo={onGo}
            onTop={(y) => {
              tops.current[i] = y;
              if (i === at.current) keep();
            }}
          />
        ))}
      </ScrollView>
      <View>
        {missedAll ? <ContentsDoor label="Checks you missed" count={missedAll} small={beside} onPress={onMissed} /> : null}
        <ContentsDoor label="My marks" count={door.count} small={beside} onPress={door.onOpen} />
        <ContentsDoor label="Sources" count={sources.length} small={beside} expanded={sourcesOpen} onPress={() => setSourcesOpen((o) => !o)} />
        {sourcesOpen ? (
          // At most half the list's height, scrolling inside itself beyond that: My marks never leaves view.
          <ScrollView style={{ maxHeight: height / 2 }} contentContainerStyle={styles.sources} accessibilityLabel="About this note">
            <Text style={[styles.meta, { color: t.muted }]}>{`${p.reviewer}, ${p.reviewed}`}</Text>
            {sources.map((s) => (
              <Text key={s} style={[styles.meta, { color: t.muted }]}>{s}</Text>
            ))}
          </ScrollView>
        ) : null}
        <ContentsDoor label="Report an error" count={0} small={beside} onPress={onReport} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  beside: { paddingHorizontal: 24, paddingTop: 26, paddingBottom: 14 },
  // The list is 220 wide on a tablet: its words need the room more than its edges do.
  narrow: { paddingHorizontal: 16 },
  drawer: { paddingHorizontal: 20, paddingBottom: 12 },
  sheet: { flexShrink: 1, minHeight: 0 },
  shrink: { flexShrink: 1 },
  head: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, paddingTop: 4, paddingBottom: 10 },
  headBeside: { fontFamily: font.heading, fontSize: type.headline.size, lineHeight: type.headline.line, paddingBottom: 12 },
  meta: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line },
  sources: { gap: 4, paddingTop: 2, paddingBottom: 8 },
});
