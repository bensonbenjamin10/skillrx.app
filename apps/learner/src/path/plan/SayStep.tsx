import type { WeeksSaid, WeeksSayChoice } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { Button, RxMark, StatusStrip } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { RxBox } from './RxBox';
import type { SayState } from './useSay';

interface Props {
  say: SayState;
  examples: readonly string[];
  /** A "For example" chip fills the box with its words. */
  onExample: (words: string) => void;
  /** A chip Rx offered: preview its whole settings, no model asked again. */
  onChoice: (c: WeeksSayChoice) => void;
  /** "Other days": question 1. */
  onOtherDays: () => void;
  /** "Change your goal": Your goal. */
  onGoal: () => void;
}

/** Rx's answer to what she typed, when it does not go straight to a preview or a question. */
function Answer({ said, onChoice, onOtherDays, onGoal }: { said: WeeksSaid } & Pick<Props, 'onChoice' | 'onOtherDays' | 'onGoal'>) {
  if (said.kind === 'preview') return null;
  const chips = said.kind === 'ask' ? said.choices : said.kind === 'cannot' ? said.offers : [];
  return (
    <View style={styles.answer}>
      <RxBox text={said.line} working={false} />
      {said.kind === 'busy' ? <Text style={styles.note}>{said.note}</Text> : null}
      {chips.length || (said.kind === 'ask' && said.missing === 'days') ? (
        <View style={styles.chips}>
          {chips.map((c) => (
            <Button key={c.label} variant="chip" label={c.label} onPress={() => onChoice(c)} />
          ))}
          {said.kind === 'ask' && said.missing === 'days' ? <Button variant="chip" label="Other days" onPress={onOtherDays} /> : null}
        </View>
      ) : null}
      {said.kind === 'goal' ? <Button variant="secondary" label="Change your goal" onPress={onGoal} /> : null}
    </View>
  );
}

/**
 * Plan with Rx, said (board PlanSayPhone): Rx asks what is coming up, "For example" chips on her own dates, and the
 * box at the foot (`SayFooter`). Her line stands as she sent it; Rx's answer is the server's line, with the chips it
 * offers. A change Rx read goes straight to the preview, a missing "how long" straight to question 2.
 */
export function SayStep({ say, examples, onExample, onChoice, onOtherDays, onGoal }: Props) {
  const line = say.state === 'idle' ? null : say.line;
  return (
    <View style={styles.root}>
      <View style={styles.rx}>
        <RxMark size={24} />
        <Text style={styles.lede}>Tell me what’s coming up: nights, a posting, days you can’t read. I’ll fit your plan around it. Nothing changes until you apply.</Text>
      </View>
      {line ? (
        <View style={styles.mine}>
          <Text style={styles.mineText}>{line}</Text>
        </View>
      ) : examples.length ? (
        <View style={styles.examples}>
          <Text style={styles.head}>For example</Text>
          {examples.map((e) => (
            <Button key={e} variant="chip" label={e} onPress={() => onExample(e)} style={styles.example} />
          ))}
        </View>
      ) : null}
      {say.state === 'sending' ? <RxBox text={null} working /> : null}
      {say.state === 'offline' ? <StatusStrip text="You’re offline. What you typed is kept." /> : null}
      {say.state === 'answered' ? <Answer said={say.said} onChoice={onChoice} onOtherDays={onOtherDays} onGoal={onGoal} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: space.lg },
  rx: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  lede: { flex: 1, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
  examples: { gap: space.sm, alignItems: 'flex-start' },
  example: { alignSelf: 'flex-start' },
  head: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.textSecondary },
  mine: { alignSelf: 'flex-end', maxWidth: '85%', paddingHorizontal: space.lg, paddingVertical: space.md, borderRadius: radius.xl, backgroundColor: color.ink },
  mineText: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.surface },
  answer: { gap: space.md },
  note: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.textSecondary },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
});
