import { font, radius, type } from '@skillrx/tokens';
import { useReaderLayout } from '@skillrx/ui';
import { useEffect, useRef, useState, useSyncExternalStore, type ComponentRef } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { placeMargin, type InkLine } from './engine';
import { useInk } from './InkContext';
import { InkPainter } from './InkPainter';
import { boxOf, foldMargin, MARGIN_IN_PLACE_LABEL, MARGIN_WEB_LABEL, unfoldMargin, type MarginFold } from './margin';
import { MARGIN_TAB, MarginTab } from './MarginTab';
import { paintLines } from './paint';
import type { MarginWriting } from './pen/wiring';
import { BLOCK_SPACE } from '../rx/ring';
import { useReaderTheme } from '../theme';

const web = Platform.OS === 'web';
const unsubscribed = () => () => {};
const nobody = (): MarginWriting | null => null;
const NONE: MarginFold = { shown: [], folded: [] };
/** The thin teal line at the paragraph's edge while a margin note is written beside it (board Main), and its gap from the column. */
const LIT = { width: 3, gap: 12 } as const;
/** How far the tab stands past the column edge at most (board MarginPortrait). */
const TAB_OUT = 16;

/**
 * A block's margin (R1-174; pen margin boards, D-86): a layer over the block's whole view in the column, which is the
 * block's ROW (`rows`: where its margin notes are measured from and where the pen measures a margin stroke). Beside it,
 * her margin notes at their distance from the column edge and the block's top, where the margin has room for them; the
 * rest folded into a tab at the paragraph's edge (phones always). The block a margin stroke is being written beside
 * shows a thin teal line at its edge (the margins' rules are the pen surface's, `MarginRules`). A block opened with "Edit
 * with the pen" shows all its notes in place while the tools are out (review M1). On the web, a note in place says
 * "Written on your tablet" under the pointer or the keyboard's focus. It takes no touch but the tab's and the web's
 * hover over the margin.
 */
export function MarginInk({ block }: { block: string }) {
  const t = useReaderTheme();
  const ink = useInk();
  const layout = useReaderLayout();
  const ref = useRef<ComponentRef<typeof View>>(null);
  const rows = ink?.rows;
  useEffect(() => {
    const view = ref.current;
    if (!rows || !view) return;
    const row = { view, own: false };
    rows.set(block, row);
    return () => rows.drop(block, row);
  }, [rows, block]);
  const writing = ink?.pen?.margin?.writing;
  const lit = useSyncExternalStore(writing?.subscribe ?? unsubscribed, writing?.get ?? nobody);
  const columnWidth = layout.contentWidth;
  const room = { left: layout.marginLeft, right: layout.marginRight };
  const lines = ink?.plan.margin.get(block);
  const editing = !!lines && ink?.editing === block && !!ink.pen?.mode.open;
  const { shown, folded } = !lines?.length ? NONE : editing ? { shown: unfoldMargin(lines, room, columnWidth), folded: [] } : foldMargin(lines, room, columnWidth, layout.layoutClass === 'phone');
  const side = lit?.block === block ? lit.side : null;
  // The tab stands at the right edge, as drawn; only when the left notes fold beside a right note in place does it go
  // to the left edge, so it never covers that note (review L7).
  const tabLeft = folded.every((l) => l.side === 'left') && shown.some((l) => l.side === 'right');
  return (
    <View ref={ref} collapsable={false} pointerEvents="box-none" style={StyleSheet.absoluteFill}>
      {side ? <View pointerEvents="none" style={[styles.lit, { left: side === 'left' ? -LIT.gap - LIT.width : columnWidth + LIT.gap, backgroundColor: t.teal }]} /> : null}
      {(['left', 'right'] as const).map((s) => {
        const mine = shown.filter((l) => l.side === s);
        return mine.length ? <MarginBox key={s} side={s} lines={mine} columnWidth={columnWidth} paper={editing} /> : null;
      })}
      {folded.length && ink ? (
        <MarginTab
          block={block}
          tabs={ink.tabs}
          count={folded.length}
          open={ink.opened === block}
          left={tabLeft ? -Math.min(TAB_OUT, room.left - MARGIN_TAB) - MARGIN_TAB : columnWidth + Math.min(TAB_OUT, room.right - MARGIN_TAB)}
          onOpen={(view) => ink.openMargin(block, view)}
        />
      ) : null}
    </View>
  );
}

/**
 * One side's notes in place. The ink takes no touch, so the words a note's arrow reaches stay clickable and selectable;
 * only the note's part in the margin is a target, for the web's hover label and a screen reader (review M3, L9).
 */
function MarginBox({ side, lines, columnWidth, paper }: { side: 'left' | 'right'; lines: readonly InkLine[]; columnWidth: number; paper: boolean }) {
  const t = useReaderTheme();
  const [hovered, setHovered] = useState(false);
  const box = boxOf(lines.map((l) => placeMargin(l, columnWidth)));
  if (!box) return null;
  const right = box.left + box.width;
  const target = side === 'left' ? { left: box.left, width: Math.max(0, Math.min(right, 0) - box.left) } : { left: Math.max(box.left, columnWidth), width: Math.max(0, right - Math.max(box.left, columnWidth)) };
  const at = { top: box.top, height: box.height };
  return (
    <>
      <View pointerEvents="none" style={[styles.abs, { left: box.left, width: box.width, ...at }, paper ? { backgroundColor: t.page, borderRadius: radius.md } : null]}>
        <InkPainter lines={paintLines(box.lines, t)} width={box.width} height={box.height} />
      </View>
      {target.width > 0 ? (
        web ? (
          <Pressable
            accessibilityRole="image"
            accessibilityLabel={MARGIN_IN_PLACE_LABEL}
            focusable
            onHoverIn={() => setHovered(true)}
            onHoverOut={() => setHovered(false)}
            onFocus={() => setHovered(true)}
            onBlur={() => setHovered(false)}
            style={[styles.abs, target, at]}
          />
        ) : (
          <View accessible accessibilityRole="image" accessibilityLabel={MARGIN_IN_PLACE_LABEL} pointerEvents="none" style={[styles.abs, target, at]} />
        )
      ) : null}
      {web && hovered ? (
        <View pointerEvents="none" style={[styles.label, { left: target.left, top: box.top + box.height + 4, backgroundColor: t.float }]}>
          <Text style={[styles.labelText, { color: t.onFloat }]}>{MARGIN_WEB_LABEL}</Text>
        </View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  lit: { position: 'absolute', top: 0, bottom: BLOCK_SPACE, width: LIT.width, borderRadius: 2 },
  abs: { position: 'absolute' },
  label: { position: 'absolute', borderRadius: radius.sm, paddingHorizontal: 10, paddingVertical: 4 },
  labelText: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line },
});
