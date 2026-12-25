import { type AskUpdateResponse, UPDATE_QUESTION_MAX, UPDATE_QUESTIONS_OPEN_MAX } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { Button, RxMark, Sheet, Skeleton } from '@skillrx/ui';
import { useEffect, useRef, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, TextInput, View, type TextStyle } from 'react-native';
import { useSpoken } from '../useSpoken';
import { useAsk } from './useAsk';

/** The least a question is (contracts). */
const LEAST = 5;
const THINKING = [{ h: 14 }, { h: 14, w: '85%' }, { h: 14, w: '55%' }] as const;
/** The teal border shows focus, so the browser's own ring is off (RN-Web accepts 'none'). */
const NO_WEB_OUTLINE = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as unknown as TextStyle) : null;

/**
 * "Ask about this update" (board ArticlePhone): Rx answers at once, from the update or its original; what it cannot
 * answer it has passed to a reviewing doctor (ADR-0039). A doctor whom its answer did not help sends the question on.
 */
export function AskSheet({ open, slug, onClose, onSent, onPassedOn }: { open: boolean; slug: string; onClose: () => void; onSent: () => void; onPassedOn: () => void }) {
  const a = useAsk(slug, onSent, onPassedOn);
  const { startAgain } = a;
  const wasOpen = useRef(open);
  useEffect(() => {
    if (open && !wasOpen.current) startAgain();
    wasOpen.current = open;
  }, [open, startAgain]);
  const [focused, setFocused] = useState(false);
  const short = a.question.length < LEAST;
  const answered = a.answer !== null && a.answer.to === a.question;
  const reply = answered ? a.answer : null;
  // Rx found an answer, or could not be asked: the doctor may send the question on. What Rx passed on waits already.
  const maySend = reply ? reply.state === 'answer' : !!a.problem;
  useSpoken(a.answer ? `${a.answer.lead} ${standsOn(a.answer)}` : null);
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
        {reply && a.busy !== 'rx' ? (
          <View accessibilityLiveRegion="polite" style={styles.answer}>
            <RxMark size={24} />
            <View style={styles.said}>
              <Text style={styles.lead}>{reply.lead}</Text>
              {reply.points.map((p, i) => (
                <Text key={i} style={styles.point}>
                  {p}
                </Text>
              ))}
              <Text style={styles.from}>{standsOn(reply)}</Text>
            </View>
          </View>
        ) : null}
        {a.problem ? (
          <Text accessibilityRole="alert" style={styles.problem}>
            {a.problem}
          </Text>
        ) : null}
        {maySend ? (
          <Button label="Send to a reviewing doctor" variant={reply ? 'secondary' : 'link'} busy={a.busy === 'doctor'} disabled={short || a.busy === 'rx'} onPress={a.send} />
        ) : null}
        {reply?.state === 'notInUpdate' ? <Button label="Done" onPress={onClose} /> : null}
        {reply ? null : <Button label="Ask Rx" busy={a.busy === 'rx'} disabled={short || a.busy === 'doctor'} onPress={a.ask} />}
        <Text style={styles.note}>What Rx cannot answer, it passes to a reviewing doctor. Their answer is shown under this update for everyone, never with your name. Leave out anything that could identify a patient.</Text>
      </ScrollView>
    </Sheet>
  );
}

/** Where an answer comes from, or what became of a question that has none. */
function standsOn(r: AskUpdateResponse): string {
  if (r.state === 'answer') return r.from === 'update' ? 'From this update.' : 'From the original document behind this update. No doctor has checked this answer.';
  return r.passedOn ? 'Passed to a reviewing doctor. The answer will be under this update.' : `Not passed on: you have ${UPDATE_QUESTIONS_OPEN_MAX} questions waiting for a reviewing doctor. Once one is answered, ask this again.`;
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
