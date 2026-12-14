import type { SavedItem, SavedLabel } from "@skillrx/contracts";
import { color, font, radius, space, type } from "@skillrx/tokens";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { LabelTag } from "./LabelTag";
import { kicker, wrong } from "./model";

/**
 * A saved section or question in Library › Saved (boards SavedLibrary*, SavedMoreStatesList; rules 4, 7 and 8): the
 * kicker ("Section · Fever of unknown origin"; a question adds its standing, amber only for "got it wrong"), the
 * section's title or the whole stem the server keeps (never cut again), the doctor's line in quotes, and the label. A
 * section or question the note no longer has says so beside the label. On two columns the chosen one is tinted.
 */
export function SavedRow({
  item,
  label,
  onPress,
  selected,
}: {
  item: SavedItem;
  label: SavedLabel | null;
  onPress: () => void;
  selected?: boolean;
}) {
  const gone = item.state === "changed";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={selected === undefined ? undefined : { selected }}
      accessibilityLabel={`${kicker(item)}. ${item.title}.${item.line ? ` Your line: ${item.line}.` : ""}${label ? ` ${label.name}.` : ""}${gone ? " No longer in the note." : ""}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        selected && styles.chosen,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.kicker, wrong(item) && styles.wrong]}>
        {kicker(item)}
      </Text>
      <Text style={item.kind === "question" ? styles.stem : styles.title}>
        {item.title}
      </Text>
      {item.line ? <Text style={styles.line}>{`“${item.line}”`}</Text> : null}
      {label || gone ? (
        <View style={styles.foot}>
          {label ? <LabelTag label={label} /> : null}
          {gone ? <Text style={styles.gone}>No longer in the note</Text> : null}
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: color.surface,
    borderWidth: 1,
    borderColor: color.border,
    borderRadius: radius.xxl,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    gap: 4,
  },
  chosen: {
    backgroundColor: color.tealTint,
    borderColor: color.teal,
    borderLeftWidth: 3,
    paddingLeft: space.lg - 2,
  },
  pressed: { opacity: 0.7 },
  kicker: {
    fontFamily: font.uiSemibold,
    fontSize: type.small.size,
    lineHeight: type.small.line,
    color: color.muted,
  },
  wrong: { color: color.amberText },
  title: {
    fontFamily: font.uiSemibold,
    fontSize: type.body.size,
    lineHeight: type.body.line,
    color: color.ink,
  },
  stem: {
    fontFamily: font.ui,
    fontSize: type.body.size,
    lineHeight: type.body.line,
    color: color.ink,
  },
  line: {
    fontFamily: font.ui,
    fontStyle: "italic",
    fontSize: type.label.size,
    lineHeight: type.label.line,
    color: color.textSecondary,
  },
  foot: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    columnGap: space.md,
    rowGap: 2,
  },
  gone: {
    fontFamily: font.uiSemibold,
    fontSize: type.caption.size,
    lineHeight: type.caption.line,
    color: color.ink,
  },
});
