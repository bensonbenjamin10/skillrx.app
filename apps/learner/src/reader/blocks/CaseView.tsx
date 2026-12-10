import type { Block } from '@skillrx/contracts';
import { font, radius, touchTarget } from '@skillrx/tokens';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../theme';
import { PageRef } from './PageRef';
import { Rich } from './Rich';

type CaseBlock = Extract<Block, { type: 'case' }>;

/**
 * A case walked as a patient (canon 07 part 6): the presentation, then each step's decision. A step that asks one of
 * the topic's questions shows it as a quick check; what happened next is revealed when the doctor asks for it.
 */
export function CaseView({ block, pageRef, question }: { block: CaseBlock; pageRef: string | null; question: (id: string) => ReactNode }) {
  const t = useReaderTheme();
  const [shown, setShown] = useState<Set<number>>(new Set());
  const text = { fontFamily: font.note, fontSize: 16, lineHeight: 24, color: t.body };
  return (
    <View style={[styles.card, { borderColor: t.border, backgroundColor: t.surface }]}>
      <Text style={[styles.label, { color: t.muted }]}>{block.title ? `CASE · ${block.title.toUpperCase()}` : 'CASE'}<PageRef label={pageRef} /></Text>
      <Rich serif spans={block.presentation} style={text} />
      {block.steps.map((s, i) => (
        <View key={i} style={[styles.step, { borderTopColor: t.border }]}>
          <Rich spans={s.prompt} style={[styles.prompt, { color: t.ink }]} />
          {s.questionId ? question(s.questionId) : null}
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
  label: { fontFamily: font.uiSemibold, fontSize: 12, lineHeight: 16, letterSpacing: 0.5 },
  step: { borderTopWidth: 1, paddingTop: 10, gap: 8 },
  prompt: { fontFamily: font.uiSemibold, fontSize: 15, lineHeight: 21 },
  reveal: { borderRadius: radius.md, padding: 12 },
  link: { minHeight: touchTarget, justifyContent: 'center', alignSelf: 'flex-start' },
  linkText: { fontFamily: font.uiSemibold, fontSize: 15 },
});
