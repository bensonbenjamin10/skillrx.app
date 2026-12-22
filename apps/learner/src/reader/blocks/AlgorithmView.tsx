import type { Block, BlockMark } from '@skillrx/contracts';
import { font, radius, touchTarget, type } from '@skillrx/tokens';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Anchored } from '../rx/Anchored';
import { useGrown } from '../textSize';
import { useReaderTheme } from '../theme';
import { BoxLabel } from './BoxLabel';
import { useBoxPad } from './useBoxPad';
import { PageRef } from './PageRef';

type AlgorithmBlock = Extract<Block, { type: 'algorithm' }>;
type Step = { nodeId: string; choice?: number };

/**
 * An algorithm the doctor steps through with native taps (board "Reader, tablet"), not a picture: the first question,
 * its answers as buttons, then the next step or the outcome. Tapping a different answer higher up changes the path
 * from there; "Start again" goes back to the first step.
 */
export function AlgorithmView({ block, pageRef, mark }: { block: AlgorithmBlock; pageRef: string | null; mark?: BlockMark['mark'] }) {
  const t = useReaderTheme();
  const grow = useGrown();
  const pad = useBoxPad(styles.card.borderWidth);
  const [path, setPath] = useState<Step[]>([{ nodeId: block.nodes[0]!.id }]);
  const node = (id: string) => block.nodes.find((n) => n.id === id)!;
  const choose = (depth: number, choice: number) => {
    const br = node(path[depth]!.nodeId).branches[choice]!;
    const next = path.slice(0, depth).concat({ nodeId: path[depth]!.nodeId, choice });
    setPath(br.to ? next.concat({ nodeId: br.to }) : next);
  };
  const last = path[path.length - 1]!;
  const outcome = last.choice !== undefined ? node(last.nodeId).branches[last.choice]?.outcome : undefined;
  return (
    <View style={[styles.card, pad === undefined ? null : { paddingHorizontal: pad }, { borderColor: t.border, backgroundColor: t.surface }]}>
      <BoxLabel mark={mark} style={[styles.label, { color: t.ink }]}>
        {block.title ? `Algorithm · ${block.title}` : 'Algorithm'}
        <PageRef label={pageRef} />
      </BoxLabel>
      {path.map((step, depth) => {
        const n = node(step.nodeId);
        return (
          <View key={`${step.nodeId}-${depth}`} style={styles.step}>
            {depth > 0 ? <Text style={[styles.arrow, { color: t.muted }]}>↓</Text> : null}
            <Text style={grow([styles.node, { color: t.ink, borderColor: t.control, backgroundColor: t.panel }])}><Anchored anchor={{ block: block.id, part: n.id }} text={n.text} /></Text>
            <View style={styles.branches}>
              {n.branches.map((br, i) => {
                const on = step.choice === i;
                return (
                  <Pressable
                    key={i}
                    accessibilityRole="button"
                    accessibilityState={{ selected: on }}
                    onPress={() => choose(depth, i)}
                    style={[styles.branch, { borderColor: on ? t.teal : t.control, backgroundColor: on ? t.tealTint : t.surface }]}
                  >
                    <Text style={grow([styles.branchText, { color: on ? t.tealText : t.ink }])}>{br.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        );
      })}
      {outcome ? (
        <View style={[styles.outcome, { backgroundColor: t.tealTint }]}>
          <Text style={grow([styles.outcomeText, { color: t.tealText }])}>{outcome}</Text>
        </View>
      ) : null}
      {path.length > 1 || last.choice !== undefined ? (
        <Pressable accessibilityRole="button" onPress={() => setPath([{ nodeId: block.nodes[0]!.id }])} style={styles.again}>
          <Text style={[styles.againText, { color: t.tealText }]}>Start again</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: radius.lg, padding: 16, gap: 8 },
  label: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line },
  // The question box and its answers take the card's full width; the answers share it equally (round 2, A25).
  step: { gap: 6, alignItems: 'stretch' },
  arrow: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, marginLeft: 16, alignSelf: 'flex-start' },
  node: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, paddingVertical: 9, paddingHorizontal: 14, borderRadius: 10, borderWidth: 1, overflow: 'hidden' },
  branches: { flexDirection: 'row', gap: 8 },
  branch: { flex: 1, minHeight: 48, paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.lg, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  branchText: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, textAlign: 'center' },
  outcome: { borderRadius: radius.md, paddingVertical: 10, paddingHorizontal: 14 },
  outcomeText: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line },
  again: { minHeight: touchTarget, justifyContent: 'center', alignSelf: 'flex-start' },
  againText: { fontFamily: font.uiSemibold, fontSize: type.label.size },
});
