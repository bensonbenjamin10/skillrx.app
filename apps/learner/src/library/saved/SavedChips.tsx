import type { SavedItem, SavedLabel } from "@skillrx/contracts";
import { color, font, savedLabelDot, space, type } from "@skillrx/tokens";
import { Button, spaceKey } from "@skillrx/ui";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
  KIND_PICKS,
  kindCount,
  labelCount,
  type SavedFilter,
  type SavedKindPick,
} from "./model";

/**
 * Your labels and Show (boards SavedLibrary*, LibSaved*): All and each label with how many are under it, a radio group;
 * then Sections, Questions, Got it wrong, Not tried, each counting what the label leaves, one at a time and let go of
 * when tapped again.
 */
export function SavedChips({
  items,
  labels,
  filter,
  onLabel,
  onKind,
  onEdit,
}: {
  items: readonly SavedItem[];
  labels: readonly SavedLabel[];
  filter: SavedFilter;
  onLabel: (id: string | null) => void;
  onKind: (k: SavedKindPick | null) => void;
  /** "Edit labels" at the head's right (board SavedLibraryPhone): opens Your labels. */
  onEdit?: () => void;
}) {
  const chip = (
    key: string,
    on: boolean,
    text: string,
    n: number,
    onPress: () => void,
    role: "radio" | "switch",
    dot?: string,
  ) => (
    <Pressable
      key={key}
      accessibilityRole={role}
      accessibilityState={{ checked: on }}
      aria-checked={on}
      accessibilityLabel={`${text}, ${n}`}
      onPress={onPress}
      {...spaceKey(onPress)}
      style={({ pressed }) => [
        styles.chip,
        on && styles.on,
        pressed && styles.pressed,
      ]}
    >
      {dot ? (
        <View
          style={[styles.dot, { backgroundColor: dot }, on && styles.dotOn]}
        />
      ) : null}
      <Text style={[styles.text, on && styles.onText]}>
        {text}
        <Text style={[styles.count, on && styles.onText]}>{`  ${n}`}</Text>
      </Text>
    </Pressable>
  );
  return (
    <View style={styles.root}>
      <View style={styles.headRow}>
        <Text style={styles.head}>Your labels</Text>
        {onEdit ? <Button variant="link" label="Edit labels" onPress={onEdit} /> : null}
      </View>
      <View
        accessibilityRole="radiogroup"
        aria-label="Your labels"
        style={styles.row}
      >
        {chip(
          "all",
          filter.label === null,
          "All",
          labelCount(items, null),
          () => onLabel(null),
          "radio",
        )}
        {labels.map((l) =>
          chip(
            l.id,
            filter.label === l.id,
            l.name,
            labelCount(items, l.id),
            () => onLabel(l.id),
            "radio",
            savedLabelDot[l.colour],
          ),
        )}
      </View>
      <Text style={styles.head}>Show</Text>
      <View style={styles.row}>
        {KIND_PICKS.map((k) => {
          const on = filter.kind === k.pick;
          return chip(
            k.pick,
            on,
            k.label,
            kindCount(items, filter.label, k.pick),
            () => onKind(on ? null : k.pick),
            "switch",
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: space.sm },
  headRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  head: {
    fontFamily: font.ui,
    fontSize: type.caption.size,
    lineHeight: type.caption.line,
    color: color.muted,
  },
  row: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
  chip: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    paddingHorizontal: 14,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: color.border,
    backgroundColor: color.surface,
  },
  on: { backgroundColor: color.ink, borderColor: color.ink },
  pressed: { opacity: 0.7 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  dotOn: {
    borderWidth: 2,
    borderColor: color.surface,
    width: 14,
    height: 14,
    borderRadius: 7,
    margin: -2,
  },
  text: { fontFamily: font.ui, fontSize: type.label.size, color: color.ink },
  onText: { color: color.surface },
  count: { fontFamily: font.ui, color: color.muted },
});
