import type { SegmentId } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import { Button, useLayout } from '@skillrx/ui';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ChoiceCard } from './ChoiceCard';
import { NameField } from './NameField';
import { OnboardingFrame } from './OnboardingFrame';
import { StateView } from './StateView';
import { useOnboarding } from './useOnboarding';
import { YearPicker } from './YearPicker';

/**
 * Spine steps 3–4: the name Rx uses and where the doctor stands (board "Where you stand"). Opens with the saved
 * answers, so coming back to change one starts from what the doctor said before.
 */
export function StageStep() {
  const { load, save, rename, saveError, retry } = useOnboarding();
  // Phone: Continue sits at the foot of the screen, as on the board. Tablet card and web: right under the answers.
  const phone = useLayout('chat', true).layoutClass === 'phone';
  const [name, setName] = useState<string | null>(null);
  const [segment, setSegment] = useState<SegmentId | null>(null);
  const [year, setYear] = useState<number | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (load.state !== 'ready')
    return (
      <OnboardingFrame step={1}>
        <StateView error={load.state === 'error' ? load.message : null} onRetry={retry} />
      </OnboardingFrame>
    );

  const { options, profile, me } = load.data;
  const nameValue = name ?? me.displayName ?? '';
  const seg = segment ?? profile?.segment ?? null;
  const yr = year ?? profile?.residencyYear ?? null;
  const segDef = options.segments.find((s) => s.id === seg);

  const next = async () => {
    const trimmed = nameValue.trim();
    if (!trimmed) return setProblem('Tell Rx what to call you.');
    if (!segDef) return setProblem('Choose where you stand right now.');
    if (segDef.hasResidencyYear && !yr) return setProblem('Choose your year of residency.');
    setProblem(null);
    setBusy(true);
    const named = trimmed === me.displayName || (await rename(trimmed));
    const saved = named && (await save({ segment: segDef.id, residencyYear: segDef.hasResidencyYear ? yr : null }));
    setBusy(false);
    if (saved) router.push('/onboarding/goal');
  };

  const message = problem ?? saveError;
  return (
    <OnboardingFrame step={1}>
      <View style={styles.name}>
        <NameField value={nameValue} onChange={(v) => { setName(v); setProblem(null); }} invalid={problem === 'Tell Rx what to call you.'} />
      </View>
      <Text accessibilityRole="header" style={styles.title}>Where do you stand right now?</Text>
      <Text style={styles.lede}>Shapes your path and Today. Switch any time; nothing is lost.</Text>
      <View style={styles.cards} accessibilityRole="radiogroup" accessibilityLabel="Where you stand">
        {options.segments.map((s) => (
          <ChoiceCard
            key={s.id}
            title={s.title}
            subtitle={s.subtitle}
            selected={seg === s.id}
            onPress={() => { setSegment(s.id); setProblem(null); }}
          />
        ))}
      </View>
      {segDef?.hasResidencyYear ? <YearPicker value={yr} onChange={(y) => { setYear(y); setProblem(null); }} /> : null}
      <View style={phone ? styles.fill : styles.gap} />
      {message ? <Text accessibilityRole="alert" style={styles.error}>{message}</Text> : null}
      <View style={styles.actions}>
        <Button label={busy ? 'Saving…' : 'Continue'} onPress={() => void next()} disabled={busy} />
      </View>
    </OnboardingFrame>
  );
}

const styles = StyleSheet.create({
  name: { marginTop: space.xxl },
  title: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink, marginTop: 22, marginBottom: space.xs },
  lede: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.muted, marginBottom: space.md },
  cards: { gap: 10 },
  fill: { flexGrow: 1, minHeight: space.xxl },
  gap: { height: space.xxl },
  error: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.danger, marginBottom: space.sm },
  actions: { marginBottom: space.sm },
});
