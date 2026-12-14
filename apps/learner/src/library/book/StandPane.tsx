import type { LibraryHome } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { RowChevron } from '@skillrx/ui';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { StateMark } from '../StateMark';
import { HeadBlock } from './HeadBlock';
import { partHeadLine } from './show';

export interface StandRow {
  slug: string;
  title: string;
  part: number;
  chapter: number;
  minutes: number | null;
}

/**
 * Home's pane on two columns (board LibHomeTablet): where the doctor stands in the whole book, today's topic, and the
 * high-yield notes they have not started, in the order their plan reaches them; three, then "Show all" from the
 * contents and states the app holds (`more`).
 */
export function StandPane({ home, onNote, more }: { home: LibraryHome; onNote: (slug: string) => void; more: (slugs: string[]) => StandRow[] }) {
  const [all, setAll] = useState(false);
  const c = home.counts;
  const first: StandRow[] = home.stand.first.map((n) => ({ slug: n.slug, title: n.title, part: n.part, chapter: n.chapter.number, minutes: n.minutes }));
  const rows = all ? [...first, ...more(home.stand.slugs.slice(first.length))] : first;
  const today = home.today;
  return (
    <View style={styles.card}>
      <HeadBlock
        eyebrow="WHERE YOU STAND"
        title={home.book?.shortLabel ?? home.subject.textbook}
        line={`${partHeadLine(c)} so far`}
        bar={c.read > 0 && c.notes > 0 ? c.read / c.notes : null}
        today={today ? { text: `${today.title}${today.part > 0 ? ` · Part ${today.part}` : ''}`, onPress: () => onNote(today.slug) } : null}
        level={2}
      />
      {home.stand.slugs.length ? (
        <View>
          <Text accessibilityRole="header" aria-level={3} style={styles.head}>{`High yield you haven’t started · ${home.stand.slugs.length}`}</Text>
          <Text style={styles.sub}>{home.own ? 'In the order your plan reaches them' : 'In the book’s order'}</Text>
          {rows.map((r) => (
            <Pressable key={r.slug} accessibilityRole="button" accessibilityLabel={`${r.title}. ${r.part > 0 ? `Part ${r.part}, ` : ''}chapter ${r.chapter}${r.minutes ? `, about ${r.minutes} minutes` : ''}.`} onPress={() => onNote(r.slug)} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
              <StateMark state="new" />
              <View style={styles.words}>
                <Text style={styles.title}>{r.title}</Text>
                <Text style={styles.line}>{[r.part > 0 ? `Part ${r.part}` : null, `Ch ${r.chapter}`, r.minutes ? `about ${r.minutes} min` : null].filter(Boolean).join(' · ')}</Text>
              </View>
              <RowChevron />
            </Pressable>
          ))}
          {!all && home.stand.slugs.length > first.length ? (
            <Pressable accessibilityRole="button" onPress={() => setAll(true)} style={({ pressed }) => [styles.more, pressed && styles.pressed]}>
              <Text style={styles.moreText}>{`Show all ${home.stand.slugs.length} ›`}</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.xxl, padding: space.xxl, gap: space.xl },
  head: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
  sub: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted, marginBottom: space.sm },
  row: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 14 },
  pressed: { opacity: 0.7 },
  words: { flex: 1, gap: 2 },
  title: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: type.body.line, color: color.ink },
  line: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  more: { minHeight: 44, justifyContent: 'center' },
  moreText: { fontFamily: font.uiSemibold, fontSize: type.caption.size, color: color.tealText },
});
