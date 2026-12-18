import { spaceKey } from '@skillrx/ui';
import { SAVED_LABEL_NAME_MAX, type SavedLabelColour } from '@skillrx/contracts';
import { color, font, radius, savedLabelDot, space, touchTarget, type } from '@skillrx/tokens';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

const COLOURS: readonly SavedLabelColour[] = ['purple', 'amber', 'blue', 'teal'];
const NAMES: Record<SavedLabelColour, string> = { purple: 'Purple', amber: 'Amber', blue: 'Blue', teal: 'Teal' };

/**
 * One label on Your labels (board SavedLabelsPhone): its dot, its name in a field that saves as you type, how many
 * items it holds and a bin. While its field has the focus the four colours show under it, the label's own ringed.
 */
export function LabelEditRow({ name, colour, count, autoFocus, onType, onLeave, onColour, onDelete }: { name: string; colour: SavedLabelColour; count: number | null; autoFocus?: boolean; onType: (t: string) => void; onLeave: () => void; onColour: (c: SavedLabelColour) => void; onDelete: (() => void) | null }) {
  const [open, setOpen] = useState(!!autoFocus);
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={[styles.dot, { backgroundColor: savedLabelDot[colour] }]} />
        <TextInput
          value={name}
          onChangeText={onType}
          onFocus={() => setOpen(true)}
          // The colours stay a moment, so a tap on one lands before they go.
          onBlur={() => {
            onLeave();
            setTimeout(() => setOpen(false), 200);
          }}
          autoFocus={autoFocus}
          maxLength={SAVED_LABEL_NAME_MAX}
          placeholder="Label name"
          placeholderTextColor={color.muted}
          accessibilityLabel="Label name"
          returnKeyType="done"
          // The teal border is the focus on the web too, not the browser's black ring over it.
          style={[styles.field, open && styles.focused, Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null]}
        />
        {count !== null ? <Text style={styles.count}>{`${count} saved`}</Text> : null}
        {onDelete ? (
          <Pressable accessibilityRole="button" accessibilityLabel={`Delete ${name}`} onPress={onDelete} hitSlop={6} style={({ pressed }) => [styles.bin, pressed && styles.pressed]}>
            <View style={styles.lid} />
            <View style={styles.can} />
          </Pressable>
        ) : null}
      </View>
      {open ? (
        <View accessibilityRole="radiogroup" aria-label="Colour" style={styles.colours}>
          {COLOURS.map((c) => (
            <Pressable key={c} accessibilityRole="radio" accessibilityLabel={NAMES[c]} accessibilityState={{ checked: c === colour }} aria-checked={c === colour} onPress={() => onColour(c)} {...spaceKey(() => onColour(c))} style={[styles.swatch, c === colour && { borderColor: savedLabelDot[c] }]}>
              <View style={[styles.fill, { backgroundColor: savedLabelDot[c] }]} />
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: space.md, padding: space.lg, borderRadius: radius.lg, borderWidth: 1, borderColor: color.border, backgroundColor: color.surface },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  dot: { width: 10, height: 10, borderRadius: 5 },
  field: { flex: 1, minWidth: 0, minHeight: touchTarget, paddingHorizontal: space.md, borderRadius: radius.md, borderWidth: 1, borderColor: color.border, fontFamily: font.ui, fontSize: type.body.size, color: color.ink },
  focused: { borderColor: color.teal, borderWidth: 2 },
  count: { fontFamily: font.ui, fontSize: type.caption.size, color: color.muted },
  bin: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center', gap: 1 },
  pressed: { opacity: 0.7 },
  lid: { width: 14, height: 1.8, backgroundColor: color.ink },
  can: { width: 10, height: 12, borderWidth: 1.8, borderTopWidth: 0, borderColor: color.ink, borderBottomLeftRadius: 2, borderBottomRightRadius: 2 },
  colours: { flexDirection: 'row', gap: space.lg, paddingLeft: space.lg },
  swatch: { width: touchTarget, height: touchTarget, borderRadius: touchTarget / 2, borderWidth: 2, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  fill: { width: 24, height: 24, borderRadius: 12 },
});
