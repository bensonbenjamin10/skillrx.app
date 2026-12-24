import { NOTE_REPORT_WORDS_MAX } from '@skillrx/contracts';
import { font, radius, touchTarget, type } from '@skillrx/tokens';
import { announceProps, Button, spaceKey } from '@skillrx/ui';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextStyle } from 'react-native';
import { focusOn, NO_RING, TAKES_FOCUS } from '../focusOn';
import { keysOutsideDialog } from '../rx/domSelection';
import { readerButtons, useReaderTheme } from '../theme';
import type { OpenReport, useReport } from './useReport';
import { choicesFor, faultLine } from './words';

const WEB = Platform.OS === 'web';
/** The teal border shows focus, so the browser's own ring is off (as every field in the reader). */
const NO_WEB_OUTLINE = WEB ? ({ outlineStyle: 'none' } as unknown as TextStyle) : null;
/** Once its sheet has come up (as the explanation's verdict). */
const FOCUS_AFTER_MS = 350;
const FOCUS_AGAIN_MS = 750;
/** Under this height there is no room for the title, the field and Send. */
const TIGHT = 220;

interface Props {
  report: OpenReport;
  edit: ReturnType<typeof useReport>['edit'];
  onSend: () => void;
}

/**
 * "Report an error" (boards ReportStart to ReportFailed, UprightReport, WebReport): what it is about, one line to pick, a
 * few words if she likes, and Send. Drawn inside a `Sheet`, which has the ✕. The title and Send stay; what is between
 * them scrolls when the keyboard is up. A send that fails keeps all of it, with the reason where the hint stood, so
 * nothing moves.
 */
export function ReportForm({ report: r, edit, onSend }: Props) {
  const t = useReaderTheme();
  const [focused, setFocused] = useState(false);
  const title = useRef<ComponentRef<typeof Text>>(null);
  // The keyboard takes room from the list, whose last thing is the field she types in: it stays in sight.
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  // A phone on its side with its keyboard up: the title and Send step aside while she types, so she sees her words.
  const [room, setRoom] = useState(TIGHT);
  const aside = focused && room < TIGHT ? styles.aside : null;
  const toField = () => {
    if (focused) requestAnimationFrame(() => scroll.current?.scrollToEnd({ animated: false }));
  };
  useEffect(() => {
    const ids = [
      setTimeout(() => focusOn(title.current), FOCUS_AFTER_MS),
      // Opened from Contents on a phone's web: that sheet, as it goes, hands the keyboard back to the note's bar.
      setTimeout(() => keysOutsideDialog() && focusOn(title.current), FOCUS_AGAIN_MS),
    ];
    return () => ids.forEach(clearTimeout);
  }, []);
  const again = r.fault === 'failed';
  const off = !r.what || r.fault === 'limit' || r.fault === 'gone';
  return (
    <View style={styles.root} onLayout={(e) => setRoom(e.nativeEvent.layout.height)}>
      <Text ref={title} {...TAKES_FOCUS} accessibilityRole="header" style={[styles.title, { color: t.ink }, NO_RING, aside]}>Report an error</Text>
      <ScrollView ref={scroll} onLayout={toField} style={styles.middle} contentContainerStyle={[styles.middleIn, aside && styles.besideClose]} keyboardShouldPersistTaps="handled" bounces={false}>
        <Text numberOfLines={3} style={[styles.about, { color: t.muted }]}>{r.about}</Text>
        <Text style={[styles.label, { color: t.ink }]}>What looks wrong?</Text>
        <View accessibilityRole="radiogroup" accessibilityLabel="What looks wrong?" style={styles.choices}>
          {choicesFor(r.target.kind).map((c) => {
            const on = r.what === c.what;
            const pick = () => edit({ what: c.what });
            return (
              <Pressable key={c.what} accessibilityRole="radio" accessibilityState={{ checked: on, disabled: r.sending }} aria-checked={on} disabled={r.sending} onPress={pick} {...spaceKey(r.sending ? null : pick)} style={({ pressed }) => [styles.choice, { borderTopColor: t.border }, pressed && styles.pressed]}>
                <View style={[styles.ring, { borderColor: on ? t.teal : t.muted }]}>{on ? <View style={[styles.dot, { backgroundColor: t.teal }]} /> : null}</View>
                <Text style={[styles.choiceText, { color: t.ink }]}>{c.label}</Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={[styles.label, styles.fieldLabel, { color: t.ink }]}>What should it say? (optional)</Text>
        <TextInput
          accessibilityLabel="What should it say? Optional."
          value={r.words}
          onChangeText={(words) => edit({ words })}
          editable={!r.sending}
          maxLength={NOTE_REPORT_WORDS_MAX}
          multiline
          rows={3}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[styles.field, { color: t.ink, backgroundColor: t.surface, borderColor: focused ? t.teal : t.muted }, focused && styles.focused, NO_WEB_OUTLINE]}
        />
        <Text {...announceProps('status', WEB)} style={[styles.hint, r.fault ? [styles.fault, { color: t.ink }] : { color: t.muted }]}>
          {r.fault ? faultLine(r.fault, !!r.words.trim()) : 'Please leave out anything about a patient.'}
        </Text>
      </ScrollView>
      <Button label={r.sending ? 'Sending…' : again ? 'Try again' : 'Send'} busy={r.sending} disabled={off} onPress={onSend} colors={readerButtons(t)} style={[styles.send, aside]} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flexGrow: 1, flexShrink: 1 },
  // Clear of the sheet's ✕.
  title: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, paddingRight: 44, marginTop: 6 },
  about: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, paddingRight: 44, marginTop: 2, marginBottom: 14 },
  // Room at the sides, so a focus ring is not cut by the scroller's edge.
  middle: { flexGrow: 0, flexShrink: 1, marginHorizontal: -4, marginBottom: 18 },
  middleIn: { paddingHorizontal: 4 },
  // With the title away the field comes up beside the sheet's ✕.
  besideClose: { paddingRight: 48 },
  label: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line },
  choices: { marginTop: 4 },
  choice: { minHeight: touchTarget + 2, flexDirection: 'row', alignItems: 'center', gap: 12, borderTopWidth: 1 },
  ring: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5 },
  choiceText: { flexShrink: 1, fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line },
  fieldLabel: { marginTop: 14, marginBottom: 6 },
  field: { height: 84, borderWidth: 1, borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 10, fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line, textAlignVertical: 'top' },
  // The thicker border takes its extra point from the padding: the words stay where they are.
  focused: { borderWidth: 2, paddingHorizontal: 11, paddingVertical: 9 },
  hint: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, marginTop: 6 },
  fault: { fontFamily: font.uiSemibold },
  send: { marginTop: 'auto' },
  aside: { display: 'none' },
  pressed: { opacity: 0.6 },
});
