import { color, font, radius, space, touchTarget, type } from '@skillrx/tokens';
import { useMeLayout } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MeIcon } from './MeIcon';
import { initials } from './model';

/** A name longer than this is set smaller, so it keeps to a line or two. */
const LONG = 22;

/** Who she is: her initials, her name with the pencil that changes it, and where she stands. */
export function MeHead({ name, role, onName }: { name: string | null; role: string | null; onName: () => void }) {
  const wide = useMeLayout().columns > 1;
  const letters = initials(name);
  const long = (name?.length ?? 0) > LONG;
  return (
    <View style={styles.row}>
      <View style={[styles.badge, wide && styles.wideBadge]} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Text allowFontScaling={false} style={styles.letters}>{letters || 'Rx'}</Text>
      </View>
      <View style={styles.words}>
        <View style={styles.line}>
          <Text accessibilityRole="header" aria-level={1} style={[styles.name, wide && styles.wideName, long && styles.longName]}>{name ?? 'Your page'}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel={name ? 'Change your name' : 'Add your name'} onPress={onName} style={({ pressed }) => [styles.edit, pressed && styles.pressed]}>
            {name ? null : <Text style={styles.add}>Add your name</Text>}
            <MeIcon name="pencil" tint={color.tealText} />
          </Pressable>
        </View>
        {role ? <Text style={styles.role}>{role}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.lg },
  badge: { width: 60, height: 60, borderRadius: radius.xxl, alignItems: 'center', justifyContent: 'center', backgroundColor: color.teal },
  wideBadge: { width: 68, height: 68 },
  letters: { fontFamily: font.headingBold, fontSize: type.paneTitle.size, lineHeight: type.paneTitle.line, color: color.onAccent },
  words: { flex: 1, minWidth: 0 },
  line: { flexDirection: 'row', alignItems: 'center', columnGap: space.xs },
  name: { flexShrink: 1, minWidth: 0, fontFamily: font.heading, fontSize: type.pageTitle.size, lineHeight: type.pageTitle.line, color: color.ink },
  wideName: { fontSize: type.noteTitle.size, lineHeight: type.noteTitle.line },
  longName: { fontSize: type.headline.size, lineHeight: type.headline.line },
  // Its touch room is wider than its drawing, and takes none from the lines above and below.
  edit: { minWidth: touchTarget, minHeight: touchTarget, marginVertical: -5, paddingHorizontal: space.sm, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.7 },
  add: { fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.tealText },
  role: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
});
