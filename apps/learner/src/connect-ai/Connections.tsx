import type { McpConnectionList } from '@skillrx/contracts';
import { color, font, radius, space, touchTarget, type } from '@skillrx/tokens';
import { StateView } from '../onboarding/StateView';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { API_URL } from '../api';
import { useSession } from '../session/context';
import { APP_NAME, type ConsentProblem, PROBLEM_WORDS, problemOf } from './words';

type Load = { kind: 'loading' } | { kind: 'problem'; problem: ConsentProblem } | { kind: 'ready'; list: McpConnectionList['connections'] };
const day = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

/** /connect-ai with no request: how to connect, and the admin's connected apps with Disconnect. */
export function Connections({ onProblem }: { onProblem: (p: ConsentProblem) => void }) {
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

  return (
    <View>
      <Text style={styles.step}>AI APPS</Text>
      <Text accessibilityRole="header" style={styles.title}>Connect Claude or ChatGPT</Text>
      <Text style={styles.lede}>In Claude: Settings → Connectors → Add custom connector. In ChatGPT: Settings → Apps → Create. Use this address:</Text>
      <View style={styles.url}>
        <Text selectable style={styles.urlText}>{`${API_URL.replace(/\/$/, '')}/mcp`}</Text>
      </View>
      <Text style={styles.label}>Connected apps</Text>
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
              <Pressable accessibilityRole="button" onPress={() => void disconnect(c.id)} disabled={busy === c.id} style={styles.hit}>
                <Text style={styles.disconnect}>{busy === c.id ? 'Disconnecting…' : 'Disconnect'}</Text>
              </Pressable>
            </View>
          ))
        : null}
    </View>
  );
}

const styles = StyleSheet.create({
  step: { fontFamily: font.uiSemibold, fontSize: type.caption.size, letterSpacing: 0.4, color: color.muted },
  title: { fontFamily: font.heading, fontSize: type.display.size, lineHeight: type.display.line, color: color.ink, marginTop: space.sm },
  lede: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary, marginTop: space.sm },
  url: { marginTop: space.md, padding: space.md, borderRadius: radius.md, borderWidth: 1, borderColor: color.border, backgroundColor: color.frame },
  urlText: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
  label: { fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.ink, marginTop: space.xxl },
  empty: { fontFamily: font.ui, fontSize: type.label.size, color: color.muted, marginTop: space.sm },
  item: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginTop: space.sm, paddingVertical: space.sm, borderBottomWidth: 1, borderBottomColor: color.border },
  itemText: { flex: 1, gap: 2 },
  itemName: { fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.ink },
  itemMeta: { fontFamily: font.ui, fontSize: type.caption.size, color: color.muted },
  hit: { minHeight: touchTarget, justifyContent: 'center' },
  disconnect: { fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.danger },
});
