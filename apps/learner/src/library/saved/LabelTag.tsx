import type { SavedLabel } from "@skillrx/contracts";
import { color, font, savedLabelDot, type } from "@skillrx/tokens";
import { StyleSheet, Text, View } from "react-native";

/** A saved item's label as the row shows it: its dot and its name (boards SavedLibrary*). */
export function LabelTag({ label }: { label: SavedLabel }) {
  return (
    <View style={styles.tag}>
      <View
        style={[styles.dot, { backgroundColor: savedLabelDot[label.colour] }]}
      />
      <Text style={styles.text}>{label.name}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: { flexDirection: "row", alignItems: "center", gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  text: {
    fontFamily: font.ui,
    fontSize: type.caption.size,
    lineHeight: type.caption.line,
    color: color.textSecondary,
  },
});
