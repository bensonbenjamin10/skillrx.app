import type { SavedItem, SavedLabel } from "@skillrx/contracts";
import { color, font, radius, space, type } from "@skillrx/tokens";
import { Button, CloseButton } from "@skillrx/ui";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { LabelTag } from "./LabelTag";
import { SavedBody } from "./SavedBody";
import { kicker, wrong } from "./model";

const web = Platform.OS === "web";

interface Props {
  item: SavedItem;
  label: SavedLabel | null;
  /** "Open in note" (or "Open the note" for one the note no longer has). */
  onOpen: () => void;
  onRemove: () => void;
  /** "Change" (or "Add your line or a label"): the save sheet as "Your saved section". Left out where it cannot open yet. */
  onChange?: () => void;
  removing: boolean;
  /** The pane on two columns draws its own ✕; the house sheet draws one itself. */
  onClose?: () => void;
  /** "Couldn't remove it. It is still saved." */
  fault: string | null;
}

/**
 * A saved section or question opened (boards LibSavedTablet, SavedMoreStatesOpen, SavedGoneWeb; rules 5 to 7): the
 * kicker, the title or the whole stem, a card when the note no longer has it, then the one foot of every state: the
 * doctor's line in quotes, the label, one link to change them, and Remove (no confirm; Undo follows) beside Open in
 * note. Between them, what it holds (`SavedBody`).
 */
export function SavedOpen({
  item,
  label,
  onOpen,
  onRemove,
  onChange,
  removing,
  onClose,
  fault,
}: Props) {
  const gone = item.state === "changed";
  const kept = [item.line ? "line" : null, label ? "label" : null].filter(
    Boolean,
  );
  const keptLine =
    kept.length === 2
      ? " Your line and label are kept."
      : kept.length === 1
        ? ` Your ${kept[0]} is kept.`
        : "";
  return (
    <View
      style={styles.root}
      {...(web && onClose
        ? { role: "region" as const, "aria-label": "The chosen saved item" }
        : null)}
    >
      <View style={styles.top}>
        <Text
          style={[styles.kicker, wrong(item) && styles.wrong]}
        >{`${item.kind === "section" ? "Saved section" : "Saved question"} · ${kicker(item).split(" · ").slice(1).join(" · ")}`}</Text>
        {onClose ? (
          <View style={styles.x}>
            <CloseButton
              onPress={onClose}
              accessibilityLabel="Close the saved item"
              inset={0}
            />
          </View>
        ) : null}
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.body}>
        <Text
          accessibilityRole="header"
          aria-level={2}
          style={item.kind === "section" ? styles.title : styles.stem}
          {...(web ? { "aria-live": "polite" as const } : null)}
        >
          {item.title}
        </Text>
        <SavedBody key={item.id} item={item} />
        {gone ? (
          <View style={styles.gone}>
            <Text style={styles.goneHead}>No longer in the note</Text>
            <Text
              style={styles.goneBody}
            >{`${item.topic.title} has changed since you saved this. ${item.kind === "section" ? "The section was taken out or now has a new heading." : "The question was taken out."}${keptLine}`}</Text>
          </View>
        ) : null}
      </ScrollView>
      <View style={styles.foot}>
        <View style={styles.mine}>
          <View style={styles.words}>
            {item.line ? (
              <Text style={styles.line}>{`“${item.line}”`}</Text>
            ) : null}
            {label ? <LabelTag label={label} /> : null}
          </View>
          {onChange ? (
            <Pressable
              accessibilityRole="button"
              onPress={onChange}
              style={({ pressed }) => [
                styles.change,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.link}>
                {item.line || label ? "Change" : "Add your line or a label"}
              </Text>
            </Pressable>
          ) : null}
        </View>
        {fault ? <Text style={styles.fault}>{fault}</Text> : null}
        <View style={styles.pair}>
          <Button
            variant="secondary"
            compact
            label="Remove"
            onPress={onRemove}
            busy={removing}
            style={styles.half}
          />
          <Button
            compact
            label={gone ? "Open the note" : "Open in note"}
            onPress={onOpen}
            style={styles.half}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: space.md, flexShrink: 1, minHeight: 0 },
  // What it holds scrolls; the foot stays in view (rule 5).
  scroll: { flexGrow: 0, flexShrink: 1, minHeight: 0 },
  body: { gap: space.md },
  top: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 32,
    paddingRight: 40,
  },
  x: { position: "absolute", right: -space.md, top: -6, width: 44, height: 44 },
  kicker: {
    flexShrink: 1,
    fontFamily: font.ui,
    fontSize: type.caption.size,
    lineHeight: type.caption.line,
    color: color.muted,
  },
  wrong: { color: color.amberText },
  title: {
    fontFamily: font.heading,
    fontSize: type.title.size,
    lineHeight: type.title.line,
    color: color.ink,
  },
  stem: {
    fontFamily: font.ui,
    fontSize: type.body.size,
    lineHeight: type.body.line,
    color: color.ink,
  },
  gone: {
    gap: space.xs,
    padding: space.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: color.border,
    backgroundColor: color.surface,
  },
  goneHead: {
    fontFamily: font.uiSemibold,
    fontSize: type.label.size,
    lineHeight: type.label.line,
    color: color.ink,
  },
  goneBody: {
    fontFamily: font.ui,
    fontSize: type.caption.size,
    lineHeight: type.caption.line,
    color: color.textSecondary,
  },
  foot: {
    gap: space.md,
    paddingTop: space.md,
    borderTopWidth: 1,
    borderTopColor: color.border,
  },
  mine: { flexDirection: "row", alignItems: "center", gap: space.md },
  words: { flex: 1, gap: 2 },
  line: {
    fontFamily: font.ui,
    fontStyle: "italic",
    fontSize: type.label.size,
    lineHeight: type.label.line,
    color: color.textSecondary,
  },
  change: { minHeight: 44, justifyContent: "center" },
  pressed: { opacity: 0.7 },
  link: {
    fontFamily: font.uiSemibold,
    fontSize: type.label.size,
    color: color.tealText,
  },
  fault: {
    fontFamily: font.ui,
    fontSize: type.caption.size,
    lineHeight: type.caption.line,
    color: color.amberText,
  },
  pair: { flexDirection: "row", gap: 10 },
  half: { flex: 1 },
});
