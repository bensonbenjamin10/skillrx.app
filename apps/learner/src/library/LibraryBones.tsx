import { color, readerTheme, space } from '@skillrx/tokens';
import { StyleSheet, View } from 'react-native';

type Kind = 'block' | 'parts' | 'notes' | 'page' | 'lines';
const PARTS = ['62%', '84%', '40%', '66%', '55%', '78%', '70%', '48%', '60%', '72%'] as const;
const NOTES = ['60%', '44%', '70%', '82%', '58%', '66%', '40%', '72%'] as const;
const LINES = ['100%', '94%', '98%', '90%', '60%'] as const;

const Bone = ({ w, h, tint, top = 0, r = 7 }: { w: number | `${number}%`; h: number; tint: string; top?: number; r?: number }) => <View style={{ width: w, height: h, marginTop: top, borderRadius: r, backgroundColor: tint }} />;

/**
 * The Library before its list is in (boards StateLibraryLoading, StateSideLoading): the shapes of what is coming at their
 * own heights and places, never a spinner, so nothing moves when it arrives.
 */
export function LibraryBones({ kind, gutter = 20, label }: { kind: Kind; gutter?: number; label: string }) {
  const warm = readerTheme.paper.track;
  const busy = { accessibilityRole: 'progressbar' as const, accessibilityLabel: label, accessibilityState: { busy: true }, 'aria-busy': true };
  if (kind === 'block')
    return (
      <View {...busy} style={[styles.block, { paddingHorizontal: gutter }]}>
        <Bone w={120} h={14} tint={warm} />
        <Bone w="74%" h={28} tint={warm} top={10} />
        <View style={styles.foot}>
          <View>
            <Bone w={150} h={16} tint={warm} />
            <Bone w={70} h={13} tint={warm} top={8} />
          </View>
          <Bone w={112} h={48} tint={warm} r={14} />
        </View>
      </View>
    );
  if (kind === 'parts')
    return (
      <View {...busy}>
        {PARTS.map((w, i) => (
          <View key={i} style={[styles.part, { marginHorizontal: gutter }]}>
            <View style={styles.fill}>
              <Bone w={w} h={16} tint={color.skeleton} />
            </View>
            <Bone w={28} h={12} tint={color.skeleton} />
          </View>
        ))}
      </View>
    );
  if (kind === 'notes')
    return (
      <View {...busy}>
        {NOTES.map((w, i) => (
          <View key={i} style={[styles.note, { marginHorizontal: gutter }]}>
            <Bone w={w} h={16} tint={color.skeleton} />
            <Bone w="50%" h={13} tint={color.skeleton} top={9} />
          </View>
        ))}
      </View>
    );
  const lines = LINES.map((w, i) => <Bone key={i} w={w} h={16} tint={warm} top={16} />);
  if (kind === 'lines') return <View {...busy}>{lines}</View>;
  return (
    <View {...busy}>
      <Bone w={130} h={14} tint={warm} />
      <Bone w="80%" h={36} tint={warm} top={12} />
      <Bone w={112} h={48} tint={warm} top={16} r={14} />
      <View style={styles.gap} />
      {lines}
    </View>
  );
}

const styles = StyleSheet.create({
  block: { height: 147, justifyContent: 'center', backgroundColor: color.pageWarm },
  foot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 },
  fill: { flex: 1 },
  part: { height: 52, flexDirection: 'row', alignItems: 'center', gap: space.md, borderBottomWidth: 1, borderBottomColor: color.line },
  note: { height: 74, justifyContent: 'center', borderBottomWidth: 1, borderBottomColor: color.line },
  gap: { height: space.md },
});
