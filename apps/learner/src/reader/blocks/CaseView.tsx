import type { Block, BlockMark } from '@skillrx/contracts';
import { font, radius, touchTarget, type } from '@skillrx/tokens';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../theme';
import { BoxLabel } from './BoxLabel';
import { InsideBox, useBoxPad } from './useBoxPad';
import { PageRef } from './PageRef';
import { Rich } from './Rich';

type CaseBlock = Extract<Block, { type: 'case' }>;

/**
 * A case walked as a patient (canon 07 part 6): the presentation, then each step's decision. A step that asks one of
 * the topic's questions shows it as a quick check; what happened next is revealed when the doctor asks for it.
 */
export function CaseView({ block, pageRef, question, mark }: { block: CaseBlock; pageRef: string | null; question: (id: string) => ReactNode; mark?: BlockMark['mark'] }) {
  const t = useReaderTheme();
  const pad = useBoxPad(styles.card.borderWidth);
  const [shown, setShown] = useState<Set<number>>(new Set());
  const text = { fontFamily: font.note, fontSize: type.body.size, lineHeight: type.body.line, color: t.body };
  return (
    <View style={[styles.card, pad === undefined ? null : { paddingHorizontal: pad }, { borderColor: t.border, backgroundColor: t.surface }]}>
      <BoxLabel mark={mark} style={[styles.label, { color: t.muted }]}>{block.title ? `Case · ${block.title}` : 'Case'}<PageRef label={pageRef} /></BoxLabel>
      <Rich serif spans={block.presentation} style={text} anchor={{ block: block.id }} />
      {block.steps.map((s, i) => (
        <View key={s.id} style={[styles.step, { borderTopColor: t.border }]}>
          <Rich spans={s.prompt} anchor={i === 0 ? { block: block.id, part: s.id } : undefined} style={[styles.prompt, { color: t.ink }]} />
          {s.questionId ? <InsideBox.Provider value>{question(s.questionId)}</InsideBox.Provider> : null}
          {shown.has(i) ? (
            <View style={[styles.reveal, { backgroundColor: t.panel }]}>
              <Rich serif spans={s.reveal} style={text} />
            </View>
          ) : (
            <Pressable accessibilityRole="button" onPress={() => setShown(new Set(shown).add(i))} style={styles.link}>
              <Text style={[styles.linkText, { color: t.tealText }]}>What happened next</Text>
            </Pressable>
          )}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: radius.lg, padding: 16, gap: 10 },
  label: { fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line },
  step: { borderTopWidth: 1, paddingTop: 10, gap: 8 },
  prompt: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line },
  reveal: { borderRadius: radius.md, padding: 12 },
  link: { minHeight: touchTarget, justifyContent: 'center', alignSelf: 'flex-start' },
  linkText: { fontFamily: font.uiSemibold, fontSize: type.label.size },
});
