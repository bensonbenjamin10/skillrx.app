import { color, font, radius, space } from '@skillrx/tokens';
import { Button, Screen } from '@skillrx/ui';
import { Redirect, router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { examLabel, minutesLabel } from '../onboarding/labels';
import { hrefFor } from '../onboarding/resume';
import { RxSays } from '../onboarding/RxSays';
import { StateView } from '../onboarding/StateView';
import { useOnboarding } from '../onboarding/useOnboarding';
import { useSession } from '../session/context';

/**
 * SCAFFOLDING until the taster (R1-05) and Today (R1-06): where onboarding lands. It shows the path the doctor just
 * set, says the taster topic is next, and keeps "change my goal" and sign-out reachable. Not designed as a screen;
 * it is replaced, not restyled.
 */
export function HomeScaffold() {
  const { signOut } = useSession();
  const { load, retry } = useOnboarding();

  if (load.state !== 'ready')
    return (
      <Screen kind="form">
        <StateView error={load.state === 'error' ? load.message : null} onRetry={retry} />
      </Screen>
    );
  const { options, profile, me } = load.data;
  if (profile?.step !== 'done') return <Redirect href={hrefFor(profile?.step ?? 'stage')} />;

  const rows = [
    ['Goal', examLabel(options, profile)],
    ['Daily time', profile.dailyMinutes ? minutesLabel(profile.dailyMinutes, true) : ''],
    ['Textbook', profile.textbook ?? ''],
  ];
  return (
    <Screen kind="form">
      <View style={styles.brand}>
        <View style={styles.mark}><Text style={styles.markText}>Rx</Text></View>
        <Text style={styles.name}>SkillRx</Text>
      </View>
      <Text accessibilityRole="header" style={styles.title}>{me.displayName ? `Good to have you, ${me.displayName}.` : 'Good to have you.'}</Text>
      <View style={styles.card}>
        {rows.map(([label, value], i) => (
          <View key={label} style={[styles.row, i < rows.length - 1 && styles.divider]}>
            <Text style={styles.label}>{label}</Text>
            <Text style={styles.value}>{value}</Text>
          </View>
        ))}
      </View>
      <View style={styles.next}>
        <RxSays>Your path is set. Your taster topic is next: a short note with a question inside, free and not counted against your time.</RxSays>
      </View>
      <Text style={styles.soon}>The taster opens here in the next update.</Text>
      <View style={styles.actions}>
        <Button label="Change my goal" variant="link" onPress={() => router.push('/onboarding/goal')} />
        <Button label="Sign out" variant="link" onPress={() => void signOut()} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  brand: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginTop: space.lg, marginBottom: space.xxl },
  mark: { width: 36, height: 36, borderRadius: 10, backgroundColor: color.teal, alignItems: 'center', justifyContent: 'center' },
  markText: { color: color.onAccent, fontFamily: font.headingBold, fontSize: 13 },
  name: { fontFamily: font.headingBold, fontSize: 20, color: color.ink },
  title: { fontFamily: font.heading, fontSize: 26, lineHeight: 32, color: color.ink, marginBottom: space.lg },
  card: { backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.lg },
  row: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm, paddingHorizontal: 14 },
  divider: { borderBottomWidth: 1, borderBottomColor: color.border },
  label: { width: 88, fontFamily: font.ui, fontSize: 13, color: color.muted },
  value: { flex: 1, fontFamily: font.uiSemibold, fontSize: 15, color: color.ink },
  next: { marginTop: space.xxl },
  soon: { marginTop: space.md, marginLeft: 42, fontFamily: font.ui, fontSize: 13, lineHeight: 18, color: color.muted },
  actions: { marginTop: space.xxl, gap: space.xs },
});
