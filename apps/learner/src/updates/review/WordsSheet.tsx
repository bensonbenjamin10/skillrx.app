import { color, font, radius, space, type } from '@skillrx/tokens';
import { Button, Sheet } from '@skillrx/ui';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput } from 'react-native';

export interface WordsAsk {
  title: string;
  body: string;
  label: string;
  action: string;
  /** The most letters; null: nothing to write, only to confirm. */
  max: number | null;
  /** Resolves to null when it went through, else why not. */
  send: (words: string) => Promise<string | null>;
  /** Another way out that needs no words. */
  instead?: { action: string; send: () => Promise<string | null> };
}

/** An admin's few words before an action: why a draft goes back, why an update is withdrawn, an answer to a doctor. */
export function WordsSheet({ ask, onClose }: { ask: WordsAsk | null; onClose: () => void }) {
  const [words, setWords] = useState('');
  const [busy, setBusy] = useState<'send' | 'instead' | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  // The last ask is kept while the sheet closes, so it never empties on its way out.
  const [shown, setShown] = useState(ask);
  useEffect(() => {
    if (!ask) return;
    setShown(ask);
    setWords('');
    setProblem(null);
  }, [ask]);
  const run = async (which: 'send' | 'instead') => {
    if (!ask || busy) return;
    setBusy(which);
    const why = await (which === 'instead' ? ask.instead!.send() : ask.send(words.trim()));
    setBusy(null);
    if (why) setProblem(why);
    else onClose();
  };
  return (
    <Sheet open={!!ask} onClose={onClose} accessibilityLabel={shown?.title}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.root}>
        <Text accessibilityRole="header" style={styles.title}>
          {shown?.title}
        </Text>
        <Text style={styles.body}>{shown?.body}</Text>
        {shown?.max === null ? null : (
          <TextInput accessibilityLabel={shown?.label} placeholder={shown?.label} placeholderTextColor={color.muted} value={words} onChangeText={setWords} maxLength={shown?.max} multiline editable={!busy} style={styles.input} />
        )}
        {problem ? (
          <Text accessibilityRole="alert" style={styles.problem}>
            {problem}
          </Text>
        ) : null}
        <Button label={shown?.action ?? ''} busy={busy === 'send'} disabled={busy === 'instead' || (shown?.max !== null && words.trim().length < 5)} onPress={() => void run('send')} />
        {shown?.instead ? <Button label={shown.instead.action} variant="link" busy={busy === 'instead'} disabled={busy === 'send'} onPress={() => void run('instead')} /> : null}
      </ScrollView>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  root: { gap: space.md },
  title: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink, paddingRight: 40 },
  body: { fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line, color: color.textSecondary },
  input: { minHeight: 110, maxHeight: 220, textAlignVertical: 'top', borderWidth: 1.5, borderColor: color.control, borderRadius: radius.md, padding: space.md, fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line, color: color.ink },
  problem: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.danger },
});
