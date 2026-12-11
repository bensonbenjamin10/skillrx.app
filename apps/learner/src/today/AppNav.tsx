import { color, font, radius, space, touchTarget, type } from '@skillrx/tokens';
import type { AppNav as NavKind } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { NavIcon } from './NavIcon';

const ITEMS = [
  { key: 'today', label: 'Today' },
  { key: 'me', label: 'Me' },
] as const;

/**
 * The app's navigation (boards "Today", "Today, tablet", "Today, web"): a tab bar on phones, a rail on tablets, a
 * sidebar with the brand on the web. Path, Library and Live join it when they are built; Me holds sign-out for now.
 */
export function AppNav({ kind, onMe }: { kind: NavKind; onMe: () => void }) {
  const wide = kind === 'sidebar';
  return (
    <View style={kind === 'bar' ? styles.bar : wide ? styles.sidebar : styles.rail} accessibilityRole="tablist">
      {kind === 'bar' ? null : (
        <View style={wide ? styles.brandWide : styles.brand}>
          <View style={styles.mark}><Text style={styles.markText}>Rx</Text></View>
          {wide ? <Text style={styles.name}>SkillRx</Text> : null}
        </View>
      )}
      {ITEMS.map((it) => {
        const active = it.key === 'today';
        const tint = active ? (kind === 'bar' ? color.teal : color.tealText) : color.muted;
        const bg = active && kind !== 'bar' ? color.tealTint : color.surface;
        return (
          <Pressable
            key={it.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={it.key === 'me' ? 'Me: your account and sign out' : it.label}
            onPress={it.key === 'me' ? onMe : undefined}
            style={[kind === 'bar' ? styles.tab : wide ? styles.row : styles.railItem, { backgroundColor: bg }]}
          >
            <NavIcon kind={it.key} tint={tint} bg={bg} />
            <Text style={[wide ? styles.rowLabel : styles.label, { color: tint }, active && styles.activeLabel]}>{it.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', justifyContent: 'space-around', paddingTop: 6, paddingHorizontal: space.sm, paddingBottom: 4 },
  tab: { width: 68, minHeight: 48, alignItems: 'center', gap: 2 },
  rail: { flex: 1, alignItems: 'center', gap: space.sm, paddingTop: 28 },
  brand: { paddingBottom: space.lg },
  railItem: { width: 72, minHeight: 56, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center', gap: 2 },
  sidebar: { flex: 1, gap: space.xs, paddingTop: space.xxl, paddingHorizontal: space.lg },
  brandWide: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: space.sm, paddingBottom: space.xxl },
  row: { minHeight: touchTarget, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: space.md, borderRadius: 10 },
  mark: { width: 36, height: 36, borderRadius: 10, backgroundColor: color.teal, alignItems: 'center', justifyContent: 'center' },
  markText: { color: color.onAccent, fontFamily: font.headingBold, fontSize: type.caption.size },
  name: { fontFamily: font.headingBold, fontSize: type.lead.size, color: color.ink },
  label: { fontFamily: font.ui, fontSize: type.small.size },
  rowLabel: { fontFamily: font.ui, fontSize: type.label.size },
  activeLabel: { fontFamily: font.uiSemibold },
});
