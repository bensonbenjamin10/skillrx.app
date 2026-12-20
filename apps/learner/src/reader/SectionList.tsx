import type { TopicRead } from '@skillrx/contracts';
import { font, touchTarget, type } from '@skillrx/tokens';
import { RowChevron, useReaderLayout } from '@skillrx/ui';
import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Section } from './model';
import { SectionRow } from './SectionRow';
import { useReaderTheme } from './theme';
import { trustParts } from './trust';

type TrustLine = TopicRead['trust'];

interface Props {
  sections: Section[];
  /** The section the doctor is in (-1 before the first). */
  current: number;
  /** How many quick checks the doctor missed in each section. */
  misses: readonly number[];
  trust: TrustLine;
  onGo: (blockId: string) => void;
  /** The door to My marks at the list's foot, with how many there are. */
  door?: { count: number; onOpen: () => void };
}

const WEB = Platform.OS === 'web';
/** The rows' side padding: the foot's words start at the rows' edge. */
const PAD = 8;

/**
 * "In this note" (board ReaderLayout, rule 4; Decision Log D-50): the note's sections on a short rail, beside the
 * column on tablet and web and in the Contents drawer. One solid dot says where the doctor is; a section she has read
 * takes an outlined tick, one ahead a ring. Under each title: "Read", "You are here" or its minutes, and in amber a
 * check she missed there. Every title has one weight and the line under it is one line, so no row changes height as she reads on. The rows scroll; My
 * marks and Sources stay at the foot, and Sources holds the trust line (who reviewed the note, the book, guidelines).
 */
export function SectionList({ sections, current, misses, trust, onGo, door }: Props) {
  const t = useReaderTheme();
  const drawer = useReaderLayout().contentsDrawer;
  // Sources is closed at the start of every note; open, it shows who reviewed the note, the book and the guidelines.
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [height, setHeight] = useState(0);
  const p = trustParts(trust);
  const sources = [p.book, ...trust.guidelines];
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
    <View style={styles.fill} onLayout={(e) => setHeight(e.nativeEvent.layout.height)}>
      <ScrollView
        ref={scroll}
        contentContainerStyle={styles.list}
        scrollEventThrottle={64}
        onScroll={(e) => void (view.current.y = e.nativeEvent.contentOffset.y)}
        onLayout={(e) => {
          view.current.height = e.nativeEvent.layout.height;
          keep();
        }}
      >
        {/* In the drawer (a tablet held upright) its own title, "Contents", says it. */}
        {drawer ? null : <Text style={[styles.head, { color: t.muted }]}>In this note</Text>}
        {sections.map((s, i) => (
          <SectionRow
            key={s.blockId}
            section={s}
            state={i === current ? 'here' : i < current ? 'read' : 'ahead'}
            misses={misses[i] ?? 0}
            rail={sections.length === 1 ? 'only' : i === 0 ? 'first' : i === sections.length - 1 ? 'last' : 'middle'}
            onGo={onGo}
            onTop={(y) => {
              tops.current[i] = y;
              if (i === at.current) keep();
            }}
          />
        ))}
      </ScrollView>
      <View style={[styles.foot, { borderTopColor: t.track }]}>
        {door ? (
          <Pressable accessibilityRole="button" accessibilityLabel={door.count ? `My marks, ${door.count}` : 'My marks'} onPress={door.onOpen} style={({ pressed }) => [styles.door, pressed && styles.pressed]}>
            <Text style={[styles.doorText, { color: t.secondary }]}>My marks</Text>
            {door.count ? <Text style={[styles.count, { color: t.muted }]}>{door.count}</Text> : null}
            <RowChevron />
          </Pressable>
        ) : null}
        <Pressable accessibilityRole="button" accessibilityLabel={`Sources, ${sources.length}`} {...(WEB ? { 'aria-expanded': sourcesOpen } : { accessibilityState: { expanded: sourcesOpen } })} onPress={() => setSourcesOpen((o) => !o)} style={({ pressed }) => [styles.door, pressed && styles.pressed]}>
          <Text style={[styles.doorText, { color: t.secondary }]}>Sources</Text>
          <Text style={[styles.count, { color: t.muted }]}>{sources.length}</Text>
          <View style={sourcesOpen ? styles.turned : null}><RowChevron /></View>
        </Pressable>
        {sourcesOpen ? (
          // At most half the list's height, scrolling inside itself beyond that: My marks never leaves view.
          <ScrollView style={{ maxHeight: height / 2 }} contentContainerStyle={styles.sources} accessibilityLabel="About this note">
            <Text style={[styles.meta, { color: t.muted }]}>{`${p.reviewer} · ${p.reviewed}`}</Text>
            {sources.map((s, i) => (
              <Text key={i} style={[styles.meta, { color: t.muted }]}>{s}</Text>
            ))}
          </ScrollView>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, paddingHorizontal: 8, paddingTop: 20, paddingBottom: 12 },
  list: { paddingBottom: 8 },
  head: { fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line, paddingHorizontal: PAD, paddingBottom: 10 },
  meta: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line },
  foot: { borderTopWidth: 1, paddingTop: 4 },
  door: { minHeight: touchTarget, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: PAD },
  // Its own width first, then the room left (no zero basis on a Text, R1-176): the count and chevron stay at the end.
  doorText: { flexGrow: 1, flexShrink: 1, minWidth: 0, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
  count: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, fontVariant: ['tabular-nums'] },
  turned: { transform: [{ rotate: '90deg' }] },
  sources: { gap: 4, paddingHorizontal: PAD, paddingTop: 2, paddingBottom: 8 },
  pressed: { opacity: 0.6 },
});
