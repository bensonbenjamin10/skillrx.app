import type { SegmentId } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { Button, FieldError, useLayout } from '@skillrx/ui';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ChoiceCard } from './ChoiceCard';
import { NameField } from './NameField';
import { OnboardingFrame } from './OnboardingFrame';
import { StateView } from './StateView';
import { useOnboarding } from './useOnboarding';
import { useSession } from '../session/context';
import { YearPicker } from './YearPicker';

type Field = 'name' | 'stage' | 'year';

/**
 * Spine steps 3–4: the name Rx uses and where the doctor stands (board "Where you stand"). Opens with the saved
 * answers, so coming back to change one starts from what the doctor said before.
 */
export function StageStep() {
  const { load, save, rename, saveError, retry } = useOnboarding();
  const { signOut } = useSession();
  // ← on the first step leaves setup: it signs out, so it asks first (round 2, A09).
  const [leaving, setLeaving] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  // Phone: Continue sits at the foot of the screen, as on the board. Tablet card and web: right under the answers.
  const phone = useLayout('chat', true).layoutClass === 'phone';
  const [name, setName] = useState<string | null>(null);
  const [segment, setSegment] = useState<SegmentId | null>(null);
  const [year, setYear] = useState<number | null>(null);
  // Each missing answer shows its problem under itself, all at once; a missing name alone also puts the cursor (and
  // the field) in view.
  const [problems, setProblems] = useState<Partial<Record<Field, string>>>({});
  const [focusName, setFocusName] = useState(0);
  const [busy, setBusy] = useState(false);

  // One way out: signing out flips the session, and SignedInOnly's redirect takes the doctor to Welcome.
  const leave = () => {
    setSigningOut(true);
    void signOut().catch(() => setSigningOut(false));
  };
  const leaveBox = (
    <View style={styles.leave} accessibilityRole="alert">
      <Text style={styles.leaveText}>Sign out and use another number? Answers you’ve saved are kept.</Text>
      <View style={styles.leaveRow}>
        <Button size="md" variant="secondary" label="Stay" disabled={signingOut} onPress={() => setLeaving(false)} style={styles.half} />
        <Button size="md" label={signingOut ? 'Signing out…' : 'Sign out'} busy={signingOut} disabled={signingOut} onPress={leave} style={styles.half} />
      </View>
      {/* No Me before setup is done: the way out of setup offers deletion too (D-55, rule 9a). */}
      <Button variant="link" label="Delete my account" disabled={signingOut} onPress={() => router.push('/delete-account')} />
    </View>
  );

  if (load.state !== 'ready')
    return (
      <OnboardingFrame step={1} onBack={signingOut ? undefined : () => setLeaving(true)}>
        {leaving ? leaveBox : null}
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
    const found: Partial<Record<Field, string>> = {};
    if (!segDef) found.stage = 'Choose where you stand right now.';
    else if (segDef.hasResidencyYear && !yr) found.year = 'Choose your year of residency.';
    if (!trimmed) found.name = 'Tell Rx what to call you.';
    setProblems(found);
    if (found.name && !found.stage && !found.year) setFocusName((k) => k + 1);
    if (!segDef || Object.keys(found).length) return;
    setBusy(true);
    const named = trimmed === me.displayName || (await rename(trimmed));
    const saved = named && (await save({ segment: segDef.id, residencyYear: segDef.hasResidencyYear ? yr : null }));
    setBusy(false);
    if (saved) router.push('/onboarding/goal');
  };

  const errorAt = (at: Field) => (problems[at] ? <View style={styles.error}><FieldError message={problems[at]} /></View> : null);
  const clear = (at: Field) => setProblems((p) => ({ ...p, [at]: undefined }));
  return (
    <OnboardingFrame step={1} onBack={busy || signingOut ? undefined : () => setLeaving(true)}>
      {leaving ? leaveBox : null}
      <Text accessibilityRole="header" style={styles.title}>Where do you stand right now?</Text>
      <Text style={styles.lede}>Shapes your path and Today. Switch any time; nothing is lost.</Text>
      <View style={[styles.cards, problems.stage ? styles.invalid : null]} accessibilityRole="radiogroup" accessibilityLabel="Where you stand">
        {options.segments.map((s) => (
          <ChoiceCard
            key={s.id}
            title={s.title}
            subtitle={s.subtitle}
            selected={seg === s.id}
            onPress={() => {
              setSegment(s.id);
              // A new stage asks its own question (or none): the year's problem belonged to the old one.
              setProblems((p) => ({ ...p, stage: undefined, year: undefined }));
            }}
          />
        ))}
      </View>
      {errorAt('stage')}
      {segDef?.hasResidencyYear ? (
        <>
          <YearPicker value={yr} onChange={(y) => { setYear(y); clear('year'); }} />
          {errorAt('year')}
        </>
      ) : null}
      <View style={styles.name}>
        <NameField value={nameValue} onChange={(v) => { setName(v); clear('name'); }} invalid={!!problems.name} focusKey={focusName} />
        {errorAt('name')}
      </View>
      <View style={phone ? styles.fill : styles.gap} />
      {saveError ? <View style={styles.error}><FieldError message={saveError} /></View> : null}
      <View style={styles.actions}>
        <Button label={busy ? 'Saving…' : 'Continue'} onPress={() => void next()} busy={busy} />
      </View>
    </OnboardingFrame>
  );
}

const styles = StyleSheet.create({
  name: { marginTop: space.xxl, gap: space.sm },
  title: { fontFamily: font.heading, fontSize: type.pageTitle.size, lineHeight: type.pageTitle.line, color: color.ink, marginTop: space.xxl, marginBottom: space.xs },
  lede: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.muted, marginBottom: space.md },
  cards: { gap: 10, borderWidth: 1, borderColor: 'transparent', borderRadius: radius.lg, margin: -5, padding: 4 },
  invalid: { borderColor: color.danger },
  leave: { marginTop: space.lg, gap: space.md, padding: space.lg, borderRadius: radius.lg, borderWidth: 1, borderColor: color.border, backgroundColor: color.surface },
  leaveText: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.text },
  leaveRow: { flexDirection: 'row', gap: space.sm },
  half: { flex: 1 },
  fill: { flexGrow: 1, minHeight: space.xxl },
  gap: { height: space.xxl },
  error: { marginTop: space.sm, marginBottom: space.sm },
  actions: { marginBottom: space.sm },
});
