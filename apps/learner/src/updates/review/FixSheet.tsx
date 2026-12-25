import type { ClaimCheck, UpdatePlace } from '@skillrx/contracts';
import { color, font, radius, space, type, updateType } from '@skillrx/tokens';
import { Button, Sheet, useSheetLayout } from '@skillrx/ui';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { changedIn } from './words';

/** A field stands as tall as the words it opens with, so none are hidden; `across`: letters on a line. */
const LINE = 23;
const heightOf = (words: string, across: number): number => Math.min(10, Math.ceil(words.length / across)) * LINE + 25;

export interface Fix {
  /** The draft whose words these are. */
  hash: string;
  claim: ClaimCheck;
  places: UpdatePlace[];
}

/**
 * The reviewing doctor puts a marked line right (boards FixSheet, FixTablet, FixWeb): what the original says, and every
 * place in the update that speaks of it, to be written again. `onSave` resolves to null when it went through, else why not.
 */
export function FixSheet({ fix, onSave, onClose }: { fix: Fix | null; onSave: (fix: Fix, changes: Array<{ at: string; words: string }>) => Promise<string | null>; onClose: () => void }) {
  const [words, setWords] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  // The last one is kept while the sheet closes, so it never empties on its way out.
  const [shown, setShown] = useState(fix);
  useEffect(() => {
    if (!fix) return;
    setShown(fix);
    setWords({});
    setProblem(null);
  }, [fix]);
  const { kind } = useSheetLayout();
  const changes = shown ? changedIn(shown.places, words) : [];
  const save = async () => {
    if (!fix || busy) return;
    if (changes.some((c) => !c.words)) return setProblem('A line cannot be left empty. To take one out, send the draft back and say so.');
    setBusy(true);
    const why = await onSave(fix, changes);
    setBusy(false);
    if (why) setProblem(why);
    else onClose();
  };
  // Words that were not found in the original are not shown as its own: they stand among those to change.
  const quote = shown?.places.some((p) => p.at.endsWith('.quote')) ? null : shown?.claim.quote;
  return (
    <Sheet open={!!fix} onClose={() => !busy && onClose()} accessibilityLabel="Fix the words" steps>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.root}>
        <Text accessibilityRole="header" style={styles.title}>
          Fix the words
        </Text>
        <View style={styles.original}>
          <Text style={styles.originalHead}>{quote ? 'What the original says' : 'Why it is marked'}</Text>
          <Text style={styles.quote}>{quote ? `“${quote}”` : `${shown?.claim.why}.`}</Text>
        </View>
        <Text style={styles.body}>{(shown?.places.length ?? 0) > 1 ? `The update speaks of it in ${shown?.places.length} places. Change each one that is wrong.` : 'Change what is wrong.'}</Text>
        {shown?.places.map((p) => (
          <View key={p.at} style={styles.field}>
            <Text style={styles.where}>{p.where}</Text>
            <TextInput accessibilityLabel={p.where} value={words[p.at] ?? p.words} onChangeText={(w) => setWords((s) => ({ ...s, [p.at]: w }))} maxLength={p.max} multiline editable={!busy} style={[styles.input, { minHeight: heightOf(p.words, kind === 'sheet' ? 34 : 62) }]} />
          </View>
        ))}
        <Text style={styles.small}>The whole update is read against the original again when you save. Doctors see nothing until you publish.</Text>
        {problem ? (
          <Text accessibilityRole="alert" style={styles.problem}>
            {problem}
          </Text>
        ) : null}
        <Button label="Save and check again" busy={busy} disabled={!changes.length} onPress={() => void save()} />
      </ScrollView>
    </Sheet>
  );
}

const meta = { fontSize: updateType.meta.size, lineHeight: updateType.meta.line };
const styles = StyleSheet.create({
  root: { gap: space.md },
  title: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink, paddingRight: 40 },
  original: { backgroundColor: color.tealTint, borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 10, gap: 2 },
  originalHead: { fontFamily: font.uiSemibold, ...meta, color: color.tealText },
  quote: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: 22, color: color.ink },
  body: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: 22, color: color.textSecondary },
  field: { gap: 6 },
  where: { fontFamily: font.uiSemibold, ...meta, color: color.textSecondary },
  input: { textAlignVertical: 'top', borderWidth: 1.5, borderColor: color.control, borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 10, fontFamily: font.ui, fontSize: type.body.size, lineHeight: LINE, color: color.ink },
  small: { fontFamily: font.ui, ...meta, color: color.muted },
  problem: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.danger },
});
