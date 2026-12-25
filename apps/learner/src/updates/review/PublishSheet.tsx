import { CORRECTION_MAX } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { Button, Sheet, spaceKey } from '@skillrx/ui';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

const LEAST = 10;
const WAYS = [
  { wrong: true, title: 'Yes, it is a correction', line: 'The update shows what was wrong and what it says now.' },
  { wrong: false, title: 'No, only wording or pictures', line: 'Nothing extra is shown.' },
] as const;

/**
 * Before a new version takes the place of the one doctors read (board PublishFix): whether that one said something
 * wrong, and what, in the line they will see. `onPublish` resolves to null when it went through, else why not.
 */
export function PublishSheet({ version, withdrawn, onPublish, onClose }: { version: number | null; withdrawn: boolean; onPublish: (correction: string | null) => Promise<string | null>; onClose: () => void }) {
  const [wrong, setWrong] = useState(true);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [shown, setShown] = useState(version);
  useEffect(() => {
    if (version === null) return;
    setShown(version);
    setProblem(null);
  }, [version]);
  const send = async () => {
    if (busy) return;
    setBusy(true);
    const why = await onPublish(wrong ? note.trim() : null);
    setBusy(false);
    if (why) setProblem(why);
    else onClose();
  };
  return (
    <Sheet open={version !== null} onClose={() => !busy && onClose()} accessibilityLabel="Publish the new version" steps>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.root}>
        <Text accessibilityRole="header" style={styles.title}>
          Publish the new version
        </Text>
        <Text style={styles.body}>{`Doctors ${withdrawn ? `read version ${shown} until it was withdrawn` : `read version ${shown} now`}. Did it say anything wrong?`}</Text>
        <View accessibilityRole="radiogroup" accessibilityLabel="Did it say anything wrong?" style={styles.ways}>
          {WAYS.map((w) => {
            const on = w.wrong === wrong;
            const pick = () => setWrong(w.wrong);
            return (
              <Pressable key={w.title} accessibilityRole="radio" accessibilityState={{ checked: on }} aria-checked={on} accessibilityLabel={`${w.title}. ${w.line}`} onPress={pick} {...spaceKey(pick)} style={[styles.way, on && styles.on]}>
                <View style={[styles.dot, on && styles.dotOn]} />
                <View style={styles.words}>
                  <Text style={styles.wayTitle}>{w.title}</Text>
                  <Text style={styles.small}>{w.line}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
        {wrong ? (
          <View style={styles.field}>
            <Text style={styles.label}>What was wrong, in one line</Text>
            <TextInput accessibilityLabel="What was wrong, in one line" value={note} onChangeText={setNote} maxLength={CORRECTION_MAX} multiline editable={!busy} style={styles.input} />
          </View>
        ) : null}
        <Text style={styles.small}>{`Your name goes on it.${wrong ? ` Doctors who read version ${shown} see it marked in their list.` : ''}`}</Text>
        {problem ? (
          <Text accessibilityRole="alert" style={styles.problem}>
            {problem}
          </Text>
        ) : null}
        <Button label={wrong ? 'Publish the correction' : 'Publish'} busy={busy} disabled={wrong && note.trim().length < LEAST} onPress={() => void send()} />
      </ScrollView>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  root: { gap: space.md },
  title: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink, paddingRight: 40 },
  body: { fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line, color: color.textSecondary },
  ways: { gap: 10 },
  way: { flexDirection: 'row', gap: 12, paddingHorizontal: 14, paddingVertical: 12, borderRadius: radius.md, borderWidth: 1.5, borderColor: color.control, backgroundColor: color.surface },
  on: { borderColor: color.teal, backgroundColor: color.tealTint },
  dot: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: color.switchEdge, backgroundColor: color.surface },
  dotOn: { borderWidth: 7, borderColor: color.teal },
  words: { flex: 1, minWidth: 0, gap: 2 },
  wayTitle: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: 22, color: color.ink },
  small: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: 20, color: color.textSecondary },
  field: { gap: 6 },
  label: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: 20, color: color.textSecondary },
  input: { minHeight: 72, textAlignVertical: 'top', borderWidth: 1.5, borderColor: color.control, borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 10, fontFamily: font.ui, fontSize: type.body.size, lineHeight: 23, color: color.ink },
  problem: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.danger },
});
