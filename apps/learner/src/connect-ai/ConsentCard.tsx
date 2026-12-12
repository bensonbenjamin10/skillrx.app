import type { McpAuthorizationView } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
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

/** "12 seconds ago", "1 minute 40 seconds ago": requests last five minutes, so seconds matter. */
const ago = (s: number): string => {
  const m = Math.floor(s / 60);
  const r = s % 60;
  const sec = `${r} second${r === 1 ? '' : 's'}`;
  return m ? `${m} minute${m === 1 ? '' : 's'}${r ? ` ${sec}` : ''} ago` : `${sec} ago`;
};

/**
 * The consent itself: which app (from its checked callback), when and from which browser the request started, what it
 * can do, where the answer goes, Allow or Deny. The name the app gave itself is shown as unverified: anyone can
 * register any name.
 */
export function ConsentCard({ view, busy, failed, onAllow, onDeny }: Props) {
  const app = APP_NAME[view.app];
  const named = view.clientName ? ` It calls itself “${view.clientName}” (unverified).` : '';
  const from = view.startedFrom;
  return (
    <View>
      <Text style={styles.step}>Connect an AI app</Text>
      <Text accessibilityRole="header" style={styles.title}>Allow {app} to work in SkillRx admin as you?</Text>
      <Text style={styles.lede}>
        {app} asked to connect to your SkillRx admin account.{named}
      </Text>
      <Text style={styles.label}>Started</Text>
      <Text style={styles.ability}>
        {ago(view.startedSecondsAgo)}, from {from.browser} (IP {from.ip})
      </Text>
      {from.sameAsThisBrowser ? (
        <Text style={styles.hint}>That is this browser.</Text>
      ) : (
        <View style={styles.warn}>
          <Text style={styles.warnText}>
            This request did not start in this browser. If someone sent you this link, Deny: allowing it would hand them your
            admin account.
          </Text>
        </View>
      )}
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
      <Text style={styles.hint}>Only allow it if you started this from {app} just now. Requests last 5 minutes.</Text>
      {failed ? (
        <Text accessibilityRole="alert" style={styles.error}>{PROBLEM_WORDS[failed].body}</Text>
      ) : null}
      <View style={styles.actions}>
        <Button label={busy === 'allow' ? 'Connecting…' : `Allow ${app}`} onPress={onAllow} busy={busy === 'allow'} disabled={busy === 'deny'} />
        <Button label={busy === 'deny' ? 'Saying no…' : 'Deny'} variant="link" onPress={onDeny} busy={busy === 'deny'} disabled={busy === 'allow'} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  step: { fontFamily: font.uiSemibold, fontSize: type.caption.size, color: color.muted },
  title: { fontFamily: font.heading, fontSize: type.pageTitle.size, lineHeight: type.pageTitle.line, color: color.ink, marginTop: space.sm },
  lede: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary, marginTop: space.sm },
  readOnly: { marginTop: space.lg, padding: space.md, borderRadius: radius.md, backgroundColor: color.tealTint },
  readOnlyText: { fontFamily: font.uiMedium, fontSize: type.label.size, lineHeight: type.label.line, color: color.tealText },
  warn: { marginTop: space.sm, padding: space.md, borderRadius: radius.md, backgroundColor: color.dangerTint },
  warnText: { fontFamily: font.uiMedium, fontSize: type.label.size, lineHeight: type.label.line, color: color.danger },
  label: { fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.ink, marginTop: space.xl },
  list: { gap: space.sm, marginTop: space.sm },
  row: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' },
  tick: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: color.teal },
  ability: { flex: 1, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.text },
  url: { marginTop: space.sm, padding: space.md, borderRadius: radius.md, borderWidth: 1, borderColor: color.border, backgroundColor: color.frame },
  urlText: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.ink },
  hint: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted, marginTop: space.sm },
  error: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.danger, marginTop: space.lg },
  actions: { marginTop: space.xxl, gap: space.xs },
});
