import { Button } from '@skillrx/ui';
import type { Confidence } from '@skillrx/contracts';
import { useState } from 'react';
import { AccessibilityInfo, StyleSheet, Text, View } from 'react-native';
import { font, type } from '@skillrx/tokens';
import { confidenceTap, PICK_FIRST } from './confidenceTap';
import { useGrown } from './textSize';
import { readerButtons, useReaderTheme } from './theme';

/**
 * Sure / Guessing before the reveal (canon 07): every answer records confidence. Shown once an option is picked; one
 * tap sends the answer with it (board ReaderPhonePick). The pair is symmetric (round 2, A18): both outlined at rest, so
 * neither is recommended; the one tapped fills. Before an option is picked (`needsPick`) they still look ready, never
 * greyed out: a tap then says "Pick an answer first" under them (premium pass SH2).
 */
export function ConfidenceButtons({ onAnswer, needsPick = false }: { onAnswer: (c: Confidence) => void; needsPick?: boolean }) {
  const t = useReaderTheme();
  const grow = useGrown();
  const [tapped, setTapped] = useState<Confidence | null>(null);
  const [early, setEarly] = useState(false);
  const send = (c: Confidence) => {
    const tap = confidenceTap(needsPick);
    if (!tap.send) {
      setEarly(true);
      // Said every time, on every platform: a repeated early tap changes no state, so a live region alone stays quiet.
      AccessibilityInfo.announceForAccessibility(tap.say);
      return;
    }
    setEarly(false);
    setTapped(c);
    onAnswer(c);
  };
  // Outlined in teal (board ReaderPhonePick): on the band's tint the neutral outline is lost.
  const colors = { ...readerButtons(t), outline: t.teal };
  const hint = needsPick ? 'Pick an answer above first' : undefined;
  return (
    <View style={styles.box}>
      <Text style={grow([styles.ask, { color: t.secondary }])}>How sure are you?</Text>
      <View style={styles.row}>
        <Button size="md" variant={tapped === 'guess' ? 'primary' : 'secondary'} label="Guessing" accessibilityLabel="Guessing: send my answer as a guess" accessibilityHint={hint} onPress={() => send('guess')} colors={colors} style={styles.one} />
        <Button size="md" variant={tapped === 'sure' ? 'primary' : 'secondary'} label="Sure" accessibilityLabel="Sure: send my answer as sure" accessibilityHint={hint} onPress={() => send('sure')} colors={colors} style={styles.one} />
      </View>
      {early && needsPick ? <Text accessibilityLiveRegion="polite" role="status" style={[styles.early, { color: t.muted }]}>{PICK_FIRST}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 8 },
  ask: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
  early: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
  row: { flexDirection: 'row', gap: 10 },
  one: { flex: 1 },
});
