import type { McpConnectionList } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import * as Clipboard from 'expo-clipboard';
import { Button } from '@skillrx/ui';
import { StateView } from '../onboarding/StateView';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { API_URL } from '../api';
import { useSession } from '../session/context';
import { APP_NAME, type ConsentProblem, PROBLEM_WORDS, problemOf } from './words';

type Load = { kind: 'loading' } | { kind: 'problem'; problem: ConsentProblem } | { kind: 'ready'; list: McpConnectionList['connections'] };
const day = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

/** Where to add the address in each app, one step a line (A47). */
const STEPS: Array<{ app: string; steps: string[] }> = [
  { app: 'In Claude', steps: ['Open Settings, then Connectors.', 'Choose Add custom connector.', 'Paste the address above.'] },
  { app: 'In ChatGPT', steps: ['Open Settings, then Apps.', 'Choose Create.', 'Paste the address above.'] },
];

interface Props {
  onProblem: (p: ConsentProblem) => void;
  /** The address went to the clipboard (true: the page shows "Copied") or could not (false: it says to select it). */
  onCopied: (ok: boolean) => void;
}

/** /connect-ai with no request: the address with Copy, how to add it, and the admin's connected apps with Disconnect. */
export function Connections({ onProblem, onCopied }: Props) {
  const { client } = useSession();
  const [load, setLoad] = useState<Load>({ kind: 'loading' });
  const [busy, setBusy] = useState<string | null>(null);
  const refresh = useCallback(() => {
    setLoad({ kind: 'loading' });
    client.ops
      .mcpConnections()
      .then((r) => setLoad({ kind: 'ready', list: r.connections }))
      .catch((e: unknown) => {
        const p = problemOf(e);
        if (p === 'notAdmin') onProblem(p);
        else setLoad({ kind: 'problem', problem: p });
      });
  }, [client, onProblem]);
  useEffect(refresh, [refresh]);

  const disconnect = async (id: string) => {
    setBusy(id);
    try {
      await client.ops.mcpDisconnect({ id });
    } catch {
      // The list below is re-read either way, so it shows the truth.
    }
    setBusy(null);
    refresh();
  };

  const address = `${API_URL.replace(/\/$/, '')}/mcp`;
  const copy = () => {
    Clipboard.setStringAsync(address).then(
      (ok) => onCopied(ok !== false),
      () => onCopied(false),
    );
  };

  return (
    <View>
      <Text style={styles.step}>Connect an AI app</Text>
      <Text accessibilityRole="header" style={styles.title}>Connect Claude or ChatGPT</Text>
      <Text style={styles.lede}>Add SkillRx admin to the app with this address.</Text>
      <View style={styles.url}>
        <Text selectable style={styles.urlText}>{address}</Text>
      </View>
      <View style={styles.copy}>
        <Button variant="secondary" size="md" label="Copy address" onPress={copy} />
      </View>
      {STEPS.map((g) => (
        <View key={g.app} style={styles.group}>
          <Text accessibilityRole="header" style={styles.label}>{g.app}</Text>
          {g.steps.map((t, i) => (
            <View key={t} style={styles.stepRow}>
              <Text style={styles.stepNo}>{i + 1}.</Text>
              <Text style={styles.stepText}>{t}</Text>
            </View>
          ))}
        </View>
      ))}
      <Text accessibilityRole="header" style={[styles.label, styles.apps]}>Connected apps</Text>
      {load.kind === 'loading' ? <StateView /> : null}
      {load.kind === 'problem' ? <StateView error={PROBLEM_WORDS[load.problem].body} onRetry={refresh} /> : null}
      {load.kind === 'ready' && load.list.length === 0 ? <Text style={styles.empty}>None yet.</Text> : null}
      {load.kind === 'ready'
        ? load.list.map((c) => (
            <View key={c.id} style={styles.item}>
              <View style={styles.itemText}>
                <Text style={styles.itemName}>{APP_NAME[c.app]}</Text>
                <Text style={styles.itemMeta}>
                  Connected {day(c.createdAt)}
                  {c.lastUsedAt ? ` · last used ${day(c.lastUsedAt)}` : ''}
                </Text>
              </View>
              <Button variant="link" destructive label={busy === c.id ? 'Disconnecting…' : 'Disconnect'} onPress={() => void disconnect(c.id)} busy={busy === c.id} />
            </View>
          ))
        : null}
    </View>
  );
}

const styles = StyleSheet.create({
  step: { fontFamily: font.uiSemibold, fontSize: type.caption.size, color: color.muted },
  title: { fontFamily: font.heading, fontSize: type.pageTitle.size, lineHeight: type.pageTitle.line, color: color.ink, marginTop: space.sm },
  lede: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary, marginTop: space.sm },
  url: { marginTop: space.md, padding: space.md, borderRadius: radius.md, borderWidth: 1, borderColor: color.border, backgroundColor: color.frame },
  urlText: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
  copy: { marginTop: space.md, alignItems: 'flex-start' },
  group: { marginTop: space.xl, gap: space.xs },
  stepRow: { flexDirection: 'row', gap: space.sm },
  stepNo: { width: 20, fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: color.muted, fontVariant: ['tabular-nums'] },
  stepText: { flex: 1, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  label: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
  apps: { marginTop: space.xxl },
  empty: { fontFamily: font.ui, fontSize: type.label.size, color: color.muted, marginTop: space.sm },
  item: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginTop: space.sm, paddingVertical: space.sm, borderBottomWidth: 1, borderBottomColor: color.border },
  itemText: { flex: 1, gap: 2 },
  itemName: { fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.ink },
  itemMeta: { fontFamily: font.ui, fontSize: type.caption.size, color: color.muted },
});
