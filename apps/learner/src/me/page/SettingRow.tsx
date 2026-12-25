import { color, font, space, type } from '@skillrx/tokens';
import { RowChevron } from '@skillrx/ui';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MeIcon, type MeIconName } from './MeIcon';

interface Props {
  icon: MeIconName;
  label: string;
  /** What it is set to now, at the row's end; undefined for a row that holds no value. Null: not read yet. */
  value?: string | null;
  /** A longer value stands under the label. */
  detail?: string | null;
  /** The detail is still being read: its line keeps its room. */
  pending?: boolean;
  danger?: boolean;
  first?: boolean;
  /** None: the row only says something. */
  onPress?: () => void;
  /** In place of the chevron. */
  end?: ReactNode;
}

/** One row of Me's settings: its icon, its name and its present value. Read out once, as one name. */
export function SettingRow({ icon, label, value, detail, pending, danger, first, onPress, end }: Props) {
  const name = [label, detail ?? value].filter(Boolean).join(', ');
  const body = (
    <>
      <MeIcon name={icon} tint={danger ? color.danger : color.muted} />
      <View style={styles.words}>
        <View style={styles.line}>
          <Text style={[styles.label, danger && styles.danger]}>{label}</Text>
          {value ? <Text style={styles.value}>{value}</Text> : null}
        </View>
        {detail || pending ? <Text style={styles.detail}>{detail ?? '\u00a0'}</Text> : null}
      </View>
      {end ?? (onPress && !danger ? <RowChevron /> : null)}
    </>
  );
  if (!onPress) return <View accessible accessibilityLabel={name} style={[styles.row, first && styles.first]}>{body}</View>;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={name} onPress={onPress} style={({ pressed }) => [styles.row, first && styles.first, pressed && styles.pressed]}>
      {body}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm, paddingHorizontal: 14, borderTopWidth: 1, borderTopColor: color.line },
  first: { borderTopWidth: 0 },
  pressed: { backgroundColor: color.frame },
  words: { flex: 1, minWidth: 0 },
  // A value with no room beside the name drops under it.
  line: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: space.md },
  label: { flexGrow: 1, fontFamily: font.uiMedium, fontSize: type.body.size, lineHeight: type.body.line, color: color.ink },
  danger: { color: color.danger },
  detail: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  value: { maxWidth: '100%', fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
});
