import type { WeeksPreview } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { RxMark } from '@skillrx/ui';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronDown } from '../../today/ChevronDown';
import { lastWordsTogether } from '../../today/labels';
import { ClockMark } from './ClockMark';
import { usePlanInPanel } from './inPanel';

/** The moves listed before the fold (`WEEKS_MOVES_SHOWN`). */
const SHOWN = 3;

/**
 * The preview before Apply (board PlanPreviewPhone): Rx's sentence, the two tiles (the path's finish, struck through
 * where it moves, and the first mock), the first three topics that move with their day before and after, the rest
 * behind a fold, and the plain promise that today stays as it is. Every word is the server's but the headings.
 */
export function PreviewBody({ preview }: { preview: WeeksPreview }) {
  const [open, setOpen] = useState(false);
  // Beside the Path the moves are marked on the rail; the panel says how many and where (board PlanTablet).
  const onRail = usePlanInPanel() && !!preview.movesSummary;
  // Anything moves at all, near or later (movesSummary counts the whole plan).
  const moving = preview.moves.length > 0 || !!preview.movesSummary;
  const shown = open ? preview.moves : preview.moves.slice(0, SHOWN);
  const fold = preview.movesSummary?.rest ?? null;
  return (
    <View style={styles.root}>
      {preview.line ? (
        <View style={styles.rx}>
          <RxMark size={24} />
          <Text style={styles.line}>{lastWordsTogether(preview.line)}</Text>
        </View>
      ) : null}
      {/* A change in which no topic moves (days off after the path's end, D-75) shows no tiles and no clock line. */}
      {preview.changed && moving && preview.effect.tiles.length ? (
        <View style={styles.tiles}>
          {preview.effect.tiles.map((t) => (
            <View key={t.label} style={styles.tile} accessible accessibilityLabel={[t.label, t.was ? `was ${t.was}, now ${t.value}` : t.value, t.note].filter(Boolean).join(', ')}>
              <Text style={styles.tileLabel}>{t.label}</Text>
              {t.was ? <Text style={styles.was}>{t.was}</Text> : null}
              <Text style={styles.tileValue}>{t.value}</Text>
              {t.note ? <Text style={styles.tileNote}>{t.note}</Text> : null}
            </View>
          ))}
        </View>
      ) : null}
      {preview.changed && moving && onRail ? (
        <View>
          <Text style={styles.head}>What moves</Text>
          <Text style={styles.railLine}>{`${preview.movesSummary?.line ?? ""}. They’re marked on your path, beside this panel.`}</Text>
        </View>
      ) : preview.changed && !preview.moves.length && preview.movesSummary ? (
        // Every move lies past the listed weeks (leave next month): the summary as one sentence, no rows, no fold, no "more".
        <View>
          <Text style={styles.head}>What moves</Text>
          <Text style={styles.railLine}>{`${preview.movesSummary.line}.`}</Text>
        </View>
      ) : preview.changed && preview.moves.length ? (
        <View>
          <Text style={styles.head}>What moves</Text>
          {shown.map((m, i) => (
            <View key={m.slug} style={[styles.move, i > 0 && styles.rule]} accessible accessibilityLabel={`${m.title}, from ${m.was} to ${m.now}`}>
              <Text style={styles.title}>{m.title}</Text>
              <Text style={styles.when}>
                <Text style={styles.strike}>{m.was}</Text>
                {' → '}
                <Text style={styles.now}>{m.now}</Text>
              </Text>
            </View>
          ))}
          {fold && preview.moves.length > SHOWN ? (
            <View style={[styles.rule, styles.foldRow]}>
              {/* The board's fold: the words with a down chevron, turned up once open. */}
              <Pressable accessibilityRole="button" accessibilityLabel={open ? 'Show fewer' : fold} accessibilityState={{ expanded: open }} onPress={() => setOpen((x) => !x)} style={({ pressed }) => [styles.fold, pressed && styles.pressed]}>
                <Text style={styles.foldLabel}>{open ? 'Show fewer' : fold}</Text>
                <View style={open ? styles.turned : null}>
                  <ChevronDown tint={color.textSecondary} />
                </View>
              </Pressable>
            </View>
          ) : fold ? (
            <Text style={[styles.rule, styles.foldText]}>{fold}</Text>
          ) : null}
          {open && preview.movesSummary?.more ? <Text style={styles.foldText}>{preview.movesSummary.more}</Text> : null}
        </View>
      ) : null}
      {preview.changed && moving ? (
        <View style={styles.noteRow}>
          <ClockMark />
          <Text style={styles.note}>Today’s topics stay as they are. Changes start tomorrow.</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: space.lg },
  rx: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  line: { flex: 1, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
  tiles: { flexDirection: 'row', gap: space.md },
  tile: { flex: 1, padding: space.lg, gap: 2, borderRadius: radius.card, borderWidth: 1, borderColor: color.border, backgroundColor: color.surface },
  tileLabel: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  was: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted, textDecorationLine: 'line-through' },
  tileValue: { fontFamily: font.headingBold, fontSize: type.lead.size, lineHeight: type.lead.line, color: color.ink },
  tileNote: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  head: { marginBottom: space.xs, fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.textSecondary },
  move: { paddingVertical: space.sm, gap: 2 },
  rule: { borderTopWidth: 1, borderTopColor: color.border },
  title: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
  when: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  strike: { textDecorationLine: 'line-through' },
  now: { fontFamily: font.uiSemibold, color: color.tealText },
  foldRow: { alignItems: 'flex-start', paddingTop: space.xs },
  fold: { flexDirection: 'row', alignItems: 'center', gap: space.xs, minHeight: 44 },
  foldLabel: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  turned: { transform: [{ rotate: '180deg' }] },
  pressed: { opacity: 0.85 },
  foldText: { paddingTop: space.sm, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  noteRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  railLine: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  note: { flex: 1, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
});
