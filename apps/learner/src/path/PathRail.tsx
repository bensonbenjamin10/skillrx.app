import type { PathPlan } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { PathNoteRow } from './PathNoteRow';
import { RAIL_WIDTH, RailMark, type RailMarkKind } from './RailMark';
import { beforeLine, earlierLine, earlierTitle, leftoverLabel, leftoverLine, MOCK_LINE, mockTitle, type Step, stepsOf, weekLabel, weekLine, weekTitle } from './view';

interface Props {
  plan: PathPlan;
  /** Every past week listed, not folded. */
  all: boolean;
  onToggleAll: () => void;
  onNote: (slug: string) => void;
  /** Opens the Library, where this week's leftovers that are not listed here are. */
  onLibrary: () => void;
}

/** One step: its mark on the rail, the line down to the next step, and its words. */
function RailStep({ mark, last, children }: { mark: RailMarkKind; last: boolean; children: ReactNode }) {
  return (
    <View style={styles.step}>
      <View style={styles.gutter}>
        <RailMark kind={mark} />
        {last ? null : <View style={[styles.line, mark === 'read' && styles.lineRead]} />}
      </View>
      <View style={[styles.body, !last && styles.gap]}>{children}</View>
    </View>
  );
}

// A week behind with nothing read is a small grey dot, never the ring of a week still to come.
/** "+48 more from earlier weeks, in the Library": the count, and the way to the notes it counts (a button, as "Open the Library" is). */
function Leftover({ n, onPress }: { n: number; onPress: () => void }) {
  const line = leftoverLine(n);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={leftoverLabel(n)} onPress={onPress} style={({ pressed }) => [styles.leftover, pressed && styles.pressed]}>
      <Text style={styles.leftoverText}>
        {line.count}
        <Text style={styles.door}>{line.door}</Text>
      </Text>
    </Pressable>
  );
}

const markOf = (s: Step): RailMarkKind => {
  if (s.kind === 'mock') return 'mock';
  if (s.kind === 'before') return 'read';
  if (s.kind === 'earlier') return s.read ? 'read' : 'empty';
  if (s.week.when === 'here') return 'here';
  if (s.week.when === 'ahead') return 'open';
  return s.week.read ? 'read' : 'empty';
};
const keyOf = (s: Step): string => (s.kind === 'week' ? `week-${s.week.week}` : s.kind);

/**
 * The plan as a rail of weeks (boards Path*): the weeks behind with what was read in them, this week ("You are here")
 * with its notes to open, the weeks ahead with what is coming, and the first mock as a milestone. Weeks older than the
 * last two fold into one step until the doctor opens them (and folds them again), so this week is never far down the
 * page. Topics read on an earlier plan (before a switch of goal) lead the rail as one line. This week's leftovers from
 * earlier weeks, other than the next read, are one counted line that opens the Library, where they all are. Nothing to
 * show: no card.
 */
export function PathRail({ plan, all, onToggleAll, onNote, onLibrary }: Props) {
  const steps = stepsOf(plan, all);
  if (!steps.length) return null;
  return (
    <View style={styles.card}>
      {steps.map((s, i) => {
        const last = i === steps.length - 1;
        if (s.kind === 'week') {
          const w = s.week;
          return (
            <RailStep key={keyOf(s)} mark={markOf(s)} last={last}>
              <View accessible accessibilityRole="header" aria-level={2} accessibilityLabel={weekLabel(w)} style={styles.head}>
                <View style={styles.titleRow}>
                  <Text style={styles.title}>{weekTitle(w)}</Text>
                  {w.when === 'here' ? (
                    <View style={styles.here}>
                      <Text style={styles.hereText}>You are here</Text>
                    </View>
                  ) : null}
                </View>
                <Text style={styles.sub}>{weekLine(w)}</Text>
              </View>
              {w.when === 'here' && (w.notes.length || w.earlier) ? (
                <View style={styles.notes}>
                  {w.notes.map((n) => (
                    <PathNoteRow key={n.slug} note={n} onPress={() => onNote(n.slug)} />
                  ))}
                  {w.earlier ? <Leftover n={w.earlier} onPress={onLibrary} /> : null}
                </View>
              ) : null}
            </RailStep>
          );
        }
        const title = s.kind === 'mock' ? mockTitle(s.date) : s.kind === 'before' ? 'Before this plan' : earlierTitle(s);
        const sub = s.kind === 'mock' ? MOCK_LINE : s.kind === 'before' ? beforeLine(s.read) : earlierLine(s.read);
        return (
          <RailStep key={keyOf(s)} mark={markOf(s)} last={last}>
            <View style={styles.foldRow}>
              <View accessible accessibilityRole="header" aria-level={2} accessibilityLabel={`${title.replace(' · ', ', ')}. ${sub}.`} style={[styles.head, styles.fill]}>
                <Text style={styles.title}>{title}</Text>
                <Text style={styles.sub}>{sub}</Text>
              </View>
              {s.kind === 'earlier' ? (
                <Button variant="link" label={s.open ? 'Hide' : 'Show'} accessibilityLabel={`${s.open ? 'Hide' : 'Show'} weeks ${s.from} to ${s.to}`} expanded={s.open} onPress={onToggleAll} />
              ) : null}
            </View>
          </RailStep>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.xxl, paddingVertical: space.lg, paddingLeft: space.md, paddingRight: space.lg },
  step: { flexDirection: 'row', gap: space.md },
  gutter: { width: RAIL_WIDTH, alignItems: 'center' },
  line: { flex: 1, width: 1.5, borderRadius: 1, backgroundColor: color.border },
  lineRead: { backgroundColor: color.teal, opacity: 0.45 },
  body: { flex: 1 },
  gap: { paddingBottom: space.lg },
  // The words start level with the mark's middle: a 28-point mark beside a 23-point title line.
  head: { paddingTop: 2, gap: 2 },
  fill: { flex: 1 },
  titleRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: space.sm, rowGap: 2 },
  title: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: type.body.line, color: color.ink },
  here: { paddingHorizontal: 10, paddingVertical: 2, borderRadius: radius.pill, backgroundColor: color.tealTint },
  hereText: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.tealText },
  sub: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  notes: { paddingTop: space.sm },
  // Level with the rows' words: past the row's mark and its gap. A touch target of its own.
  leftover: { minHeight: 44, justifyContent: 'center', paddingLeft: 38, paddingRight: space.sm, borderRadius: radius.md },
  leftoverText: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  door: { fontFamily: font.uiSemibold, color: color.tealText },
  pressed: { opacity: 0.7 },
  foldRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
});
