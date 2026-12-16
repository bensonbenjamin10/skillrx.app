import { font, radius, type } from '@skillrx/tokens';
import { useReaderLayout } from '@skillrx/ui';
import { useEffect, useRef, useState, useSyncExternalStore, type ComponentRef } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { placeMargin } from './engine';
import { useInk } from './InkContext';
import { InkPainter } from './InkPainter';
import { boxOf, foldMargin, MARGIN_WEB_LABEL, rulesPath, ruleStrip } from './margin';
import { MARGIN_TAB, MarginTab } from './MarginTab';
import { paintLines } from './paint';
import type { MarginWriting } from './pen/wiring';
import { BLOCK_SPACE } from '../rx/ring';
import { useReaderTheme } from '../theme';

const web = Platform.OS === 'web';
const unsubscribed = () => () => {};
const nobody = (): MarginWriting | null => null;
/** The thin teal line at the paragraph's edge while a margin note is written beside it (board Main), and its gap from the column. */
const LIT = { width: 3, gap: 12 } as const;

/**
 * A block's margin (R1-174; pen margin boards, D-86): a layer over the block's whole view in the column, which is the
 * block's ROW (`rows`: where its margin notes are measured from and where the pen measures a margin stroke). Beside it,
 * her margin notes at their distance from the column edge and the block's top, where the margin has room for them; the
 * rest folded into a tab at the paragraph's edge (phones always). While the pen's tools are out, faint lines in the
 * margins, and the block a margin stroke is written beside shows a thin teal line at its edge. On the web, a note in
 * place says "Written on your tablet" under the pointer. It takes no touch but the tab's and the web's hover.
 */
export function MarginInk({ block }: { block: string }) {
  const t = useReaderTheme();
  const ink = useInk();
  const layout = useReaderLayout();
  const ref = useRef<ComponentRef<typeof View>>(null);
  const [height, setHeight] = useState(0);
  const [hovered, setHovered] = useState(false);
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
  const lines = ink?.plan.margin.get(block) ?? [];
  const { shown, folded } = foldMargin(lines, room, columnWidth, layout.layoutClass === 'phone');
  const box = shown.length ? boxOf(shown.map((l) => placeMargin(l, columnWidth))) : null;
  const ruled = !!ink?.pen?.margin && ink.pen.mode.open && height > 0;
  const side = lit?.block === block ? lit.side : null;
  return (
    <View ref={ref} collapsable={false} pointerEvents="box-none" style={StyleSheet.absoluteFill} onLayout={(e) => setHeight(e.nativeEvent.layout.height)}>
      {ruled ? <Rules room={room} columnWidth={columnWidth} height={height} colour={t.border} /> : null}
      {side ? <View pointerEvents="none" style={[styles.lit, { left: side === 'left' ? -LIT.gap - LIT.width : columnWidth + LIT.gap, backgroundColor: t.teal }]} /> : null}
      {box ? (
        <Pressable
          accessible={false}
          disabled={!web}
          pointerEvents={web ? 'auto' : 'none'}
          onHoverIn={() => setHovered(true)}
          onHoverOut={() => setHovered(false)}
          style={[styles.box, { left: box.left, top: box.top, width: box.width, height: box.height }]}
        >
          <InkPainter lines={paintLines(box.lines, t)} width={box.width} height={box.height} />
        </Pressable>
      ) : null}
      {box && web && hovered ? (
        <View pointerEvents="none" style={[styles.label, { left: box.left, top: box.top + box.height + 4, backgroundColor: t.float }]}>
          <Text style={[styles.labelText, { color: t.onFloat }]}>{MARGIN_WEB_LABEL}</Text>
        </View>
      ) : null}
      {folded.length && ink ? <MarginTab count={folded.length} open={ink.opened === block} left={columnWidth + Math.min(16, room.right - MARGIN_TAB)} onOpen={(view) => ink.openMargin(block, view)} /> : null}
    </View>
  );
}

/** The faint lines in both margins, as far down as the block's row reaches. */
function Rules({ room, columnWidth, height, colour }: { room: { left: number; right: number }; columnWidth: number; height: number; colour: string }) {
  return (
    <>
      {(['left', 'right'] as const).map((s) => {
        const strip = ruleStrip(s, room, columnWidth);
        if (!strip) return null;
        const d = rulesPath(strip.width, height);
        return d ? (
          <View key={s} pointerEvents="none" style={[styles.rules, { left: strip.left, width: strip.width, height }]}>
            <InkPainter lines={[{ key: s, d, colour, width: 1, highlighter: false }]} width={strip.width} height={height} />
          </View>
        ) : null;
      })}
    </>
  );
}

const styles = StyleSheet.create({
  lit: { position: 'absolute', top: 0, bottom: BLOCK_SPACE, width: LIT.width, borderRadius: 2 },
  box: { position: 'absolute' },
  rules: { position: 'absolute', top: 0 },
  label: { position: 'absolute', borderRadius: radius.sm, paddingHorizontal: 10, paddingVertical: 4 },
  labelText: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line },
});
