import type { PathPlan, WeeksPreview } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PathNoteRow } from './PathNoteRow';
import { RailMoves } from './RailMoves';
import { RAIL_WIDTH, RailMark, type RailMarkKind } from './RailMark';
import { weekPreview } from './railPreview';
import { beforeLine, earlierLine, earlierTitle, markOf, MOCK_LINE, mockTitle, type Step, stepsOf, weekLabel, weekLine, weekTitle } from './view';

interface Props {
  plan: PathPlan;
  /** Every past week listed, not folded. */
  all: boolean;
  onToggleAll: () => void;
  onNote: (slug: string) => void;
  /** Plan with Rx's preview, open beside the rail (boards PlanTablet, PlanWeb): the weeks it changes say so. */
  preview?: WeeksPreview | null;
  /** "Your weeks are changed." with Undo stands: the weeks with set days wear "Changed" until it goes (design). */
  changed?: boolean;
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

const keyOf = (s: Step): string => (s.kind === 'week' ? `week-${s.week.week}` : s.kind);

/**
 * The plan as a rail of weeks (boards Path*): the weeks behind with what was read in them, this week ("You are here")
 * with its notes to open, the weeks ahead with what is coming, and the first mock as a milestone. Weeks older than the
 * last two fold into one step until the doctor opens them (and folds them again), so this week is never far down the
 * page. Topics read on an earlier plan (before a switch of goal) lead the rail as one line. The plan lays what is
 * unread from today, so no week holds leftovers. Nothing to show: no card.
 */
export function PathRail({ plan, all, onToggleAll, onNote, preview = null, changed = false }: Props) {
  const steps = stepsOf(plan, all);
  if (!steps.length) return null;
  return (
    <View style={styles.card}>
      {steps.map((s, i) => {
        const last = i === steps.length - 1;
        if (s.kind === 'week') {
          const w = s.week;
          const wp = weekPreview(preview, w);
          const tag = w.when === 'here' ? 'You are here' : wp ? 'Preview' : changed && w.when === 'ahead' && w.set ? 'Changed' : null;
          const sub = wp?.line || weekLine(w);
          return (
            <RailStep key={keyOf(s)} mark={markOf(s)} last={last}>
              <View accessible accessibilityRole="header" aria-level={2} accessibilityLabel={wp || tag === 'Changed' ? `${weekTitle(w).replace(' · ', ', ')}, ${tag === 'You are here' ? 'you are here' : tag?.toLowerCase()}. ${sub.replace(/ · /g, ': ')}.` : weekLabel(w)} style={styles.head}>
                <View style={styles.titleRow}>
                  <Text style={styles.title}>{weekTitle(w)}</Text>
                  {tag ? (
                    <View style={[styles.here, tag === 'Preview' && styles.preview]}>
                      <Text style={styles.hereText}>{tag}</Text>
                    </View>
                  ) : null}
                </View>
                <Text style={styles.sub}>{sub}</Text>
              </View>
              {wp?.moves.length ? <RailMoves moves={wp.moves} rest={wp.rest} /> : null}
              {w.when === 'here' && w.notes.length ? (
                <View style={styles.notes}>
                  {w.notes.map((n) => (
                    <PathNoteRow key={n.slug} note={n} onPress={() => onNote(n.slug)} />
                  ))}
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
  // The weeks a preview would change: outlined, not filled, until she applies it.
  preview: { backgroundColor: color.surface, borderWidth: 1, borderColor: color.teal, paddingVertical: 1 },
  hereText: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.tealText },
  sub: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  notes: { paddingTop: space.sm },
  foldRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
});
