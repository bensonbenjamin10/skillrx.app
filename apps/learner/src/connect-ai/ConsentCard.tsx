import type { McpAuthorizationView } from '@skillrx/contracts';
import { color, font, radius, space } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { APP_NAME, type ConsentProblem, PROBLEM_WORDS } from './words';

interface Props {
  view: McpAuthorizationView;
  busy: 'allow' | 'deny' | null;
  failed: ConsentProblem | null;
  onAllow: () => void;
  onDeny: () => void;
}

/** The consent itself: which app, what it can do, where the answer goes, Allow or Deny. */
export function ConsentCard({ view, busy, failed, onAllow, onDeny }: Props) {
  const app = APP_NAME[view.app];
  const named = view.clientName && view.clientName !== app ? ` (it calls itself “${view.clientName}”)` : '';
  return (
    <View>
      <Text style={styles.step}>CONNECT AN AI APP</Text>
      <Text accessibilityRole="header" style={styles.title}>Allow {app} to work in SkillRx admin as you?</Text>
      <Text style={styles.lede}>
        {app}
        {named} asked to connect to your SkillRx admin account.
      </Text>
      {view.writesEnabled ? null : (
        <View style={styles.readOnly}>
          <Text style={styles.readOnlyText}>Read only for now: changes through AI apps are switched off.</Text>
        </View>
      )}
      <Text style={styles.label}>It will be able to</Text>
      <View style={styles.list}>
        {view.abilities.map((a) => (
          <View key={a} style={styles.row}>
            <Text style={styles.tick}>✓</Text>
            <Text style={styles.ability}>{a}</Text>
          </View>
        ))}
      </View>
      <Text style={styles.label}>Your answer goes to</Text>
      <View style={styles.url}>
        <Text selectable style={styles.urlText}>{view.redirectUri}</Text>
      </View>
      <Text style={styles.hint}>Only allow it if you started this from {app} just now.</Text>
      {failed ? (
        <Text accessibilityRole="alert" style={styles.error}>{PROBLEM_WORDS[failed].body}</Text>
      ) : null}
      <View style={styles.actions}>
        <Button label={busy === 'allow' ? 'Connecting…' : `Allow ${app}`} onPress={onAllow} disabled={!!busy} />
        <Button label={busy === 'deny' ? 'Saying no…' : 'Deny'} variant="link" onPress={onDeny} disabled={!!busy} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  step: { fontFamily: font.uiSemibold, fontSize: 13, letterSpacing: 0.4, color: color.muted },
  title: { fontFamily: font.heading, fontSize: 26, lineHeight: 32, color: color.ink, marginTop: space.sm },
  lede: { fontFamily: font.ui, fontSize: 15, lineHeight: 22, color: color.textSecondary, marginTop: space.sm },
  readOnly: { marginTop: space.lg, padding: space.md, borderRadius: radius.md, backgroundColor: color.tealTint },
  readOnlyText: { fontFamily: font.uiMedium, fontSize: 14, lineHeight: 20, color: color.tealText },
  label: { fontFamily: font.uiSemibold, fontSize: 14, color: color.ink, marginTop: space.xl },
  list: { gap: space.sm, marginTop: space.sm },
  row: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' },
  tick: { fontFamily: font.uiSemibold, fontSize: 15, lineHeight: 22, color: color.teal },
  ability: { flex: 1, fontFamily: font.ui, fontSize: 15, lineHeight: 22, color: color.text },
  url: { marginTop: space.sm, padding: space.md, borderRadius: radius.md, borderWidth: 1, borderColor: color.border, backgroundColor: color.frame },
  urlText: { fontFamily: font.ui, fontSize: 13, lineHeight: 19, color: color.ink },
  hint: { fontFamily: font.ui, fontSize: 13, lineHeight: 19, color: color.muted, marginTop: space.sm },
  error: { fontFamily: font.ui, fontSize: 13, lineHeight: 19, color: color.danger, marginTop: space.lg },
  actions: { marginTop: space.xxl, gap: space.xs },
});
