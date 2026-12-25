import { UPDATE_QUESTION_MAX } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { Button, RxMark, Sheet, Skeleton } from '@skillrx/ui';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform, ScrollView, StyleSheet, Text, TextInput, View, type TextStyle } from 'react-native';
import { useAsk } from './useAsk';

/** The least a question is (contracts). */
const LEAST = 5;
const THINKING = [{ h: 14 }, { h: 14, w: '85%' }, { h: 14, w: '55%' }] as const;
/** The teal border shows focus, so the browser's own ring is off (RN-Web accepts 'none'). */
const NO_WEB_OUTLINE = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as unknown as TextStyle) : null;

/**
 * "Ask about this update" (board ArticlePhone): Rx answers from the update alone; whatever it says, the doctor may
 * still send the question to a reviewing doctor, whose answer stands under the update for everyone.
 */
export function AskSheet({ open, slug, onClose, onSent }: { open: boolean; slug: string; onClose: () => void; onSent: () => void }) {
  const a = useAsk(slug, onSent);
  const [focused, setFocused] = useState(false);
  const short = a.question.length < LEAST;
  const answered = a.answer !== null && a.answer.to === a.question;
  // A live region speaks on Android and the web; iOS is told.
  const lead = a.answer?.lead ?? null;
  useEffect(() => {
    if (Platform.OS === 'ios' && lead) AccessibilityInfo.announceForAccessibility(lead);
  }, [lead]);
  return (
    <Sheet open={open} onClose={onClose} accessibilityLabel="Ask about this update">
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.root}>
        <Text accessibilityRole="header" style={styles.title}>
          Ask about this update
        </Text>
        <TextInput
          accessibilityLabel="Your question"
          placeholder="What would you like to know?"
          placeholderTextColor={color.muted}
          value={a.words}
          onChangeText={a.setWords}
          maxLength={UPDATE_QUESTION_MAX}
          multiline
          editable={!a.busy}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[styles.input, focused && styles.focused, NO_WEB_OUTLINE]}
        />
        {a.busy === 'rx' ? <Skeleton bones={THINKING} label="Rx is reading the update" /> : null}
        {answered && a.busy !== 'rx' ? (
          <View accessibilityLiveRegion="polite" style={styles.answer}>
            <RxMark size={24} />
            <View style={styles.said}>
              <Text style={styles.lead}>{a.answer!.lead}</Text>
              {a.answer!.points.map((p, i) => (
                <Text key={i} style={styles.point}>
                  {p}
                </Text>
              ))}
              <Text style={styles.from}>{a.answer!.state === 'answer' ? 'From this update only.' : 'Rx answers from this update only, and it does not cover that.'}</Text>
            </View>
          </View>
        ) : null}
        {a.problem ? (
          <Text accessibilityRole="alert" style={styles.problem}>
            {a.problem}
          </Text>
        ) : null}
        {answered || a.problem ? (
          <Button label="Send to a reviewing doctor" variant={answered ? 'secondary' : 'link'} busy={a.busy === 'doctor'} disabled={short || a.busy === 'rx'} onPress={a.send} />
        ) : null}
        {answered ? null : <Button label="Ask Rx" busy={a.busy === 'rx'} disabled={short || a.busy === 'doctor'} onPress={a.ask} />}
        <Text style={styles.note}>A reviewing doctor’s answer is shown here for everyone. Your name is never shown. Leave out anything that could identify a patient.</Text>
      </ScrollView>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  root: { gap: space.md },
  title: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink, paddingRight: 40 },
  input: { minHeight: 96, maxHeight: 180, textAlignVertical: 'top', borderWidth: 1.5, borderColor: color.control, borderRadius: radius.md, padding: space.md, fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line, color: color.ink, backgroundColor: color.surface },
  focused: { borderColor: color.teal },
  answer: { flexDirection: 'row', gap: space.md, backgroundColor: color.tealTint, borderRadius: radius.card, padding: space.lg },
  said: { flex: 1, minWidth: 0, gap: 6 },
  lead: { fontFamily: font.uiMedium, fontSize: type.body.size, lineHeight: type.body.line, color: color.ink },
  point: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: 22, color: color.text },
  from: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.tealText },
  problem: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.danger },
  note: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
});
