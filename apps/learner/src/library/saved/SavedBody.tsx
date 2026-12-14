import type { SavedItem } from "@skillrx/contracts";
import { color, font, radius, space, type } from "@skillrx/tokens";
import { Button, Skeleton } from "@skillrx/ui";
import { useState, type ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Callout } from "../../reader/blocks/Callout";
import { Heading } from "../../reader/blocks/Heading";
import { ListView } from "../../reader/blocks/ListView";
import { Prose } from "../../reader/blocks/Prose";
import { Rich } from "../../reader/blocks/Rich";
import { TableView } from "../../reader/blocks/TableView";
import { sectionBlocks } from "./sectionBlocks";
import { useSavedTopic } from "./useSavedTopic";

type Block = ReturnType<typeof sectionBlocks>[number];

function blockOf(b: Block): ReactNode {
  switch (b.type) {
    case "heading":
      return <Heading block={b} pageRef={null} />;
    case "text":
      return <Prose spans={b.content} pageRef={null} />;
    case "pearl":
    case "trap":
    case "india":
    case "mnemonic":
      return <Callout block={b} pageRef={null} />;
    case "list":
    case "summary":
      return <ListView block={b} pageRef={null} />;
    case "table":
      return <TableView block={b} pageRef={null} />;
    default:
      // Pictures, video, lessons, cases and checks wait in the note, one tap away ("Open in note").
      return null;
  }
}

/**
 * What a saved item holds, opened (boards SavedMoreStatesOpen, LibSavedTablet; rule 4): a section's own words as the
 * live note has them, in the note's type; a question's options as a plain lettered list, read here and not picked,
 * with "Show the answer" (the answer's row tinted, then "Why B" in the note's own words; nothing sent, nothing
 * counted). Not tried: the answer is not offered. Nothing for an item the note no longer has.
 */
export function SavedBody({ item }: { item: SavedItem }) {
  const { topic, failed, retry } = useSavedTopic(
    item.state === "changed" ? null : item.topic.slug,
  );
  const [shown, setShown] = useState(false);
  if (item.state === "changed") return null;
  if (!topic)
    return failed ? (
      <View style={styles.quiet}>
        <Text style={styles.muted}>
          Couldn’t load the note’s words just now.
        </Text>
        <Button variant="link" label="Try again" onPress={retry} />
      </View>
    ) : (
      <Skeleton
        bones={[
          { h: 14, w: "90%" },
          { h: 14, w: "80%" },
          { h: 14, w: "60%" },
        ]}
        label="Loading the note’s words"
        gap={space.sm}
      />
    );
  if (item.kind === "section") {
    const blocks = sectionBlocks(topic.blocks, item.anchor)
      .map((b) => ({ b, view: blockOf(b) }))
      .filter((x) => x.view !== null);
    return blocks.length ? (
      <View style={styles.blocks}>
        {blocks.map(({ b, view }) => (
          <View key={b.id}>{view}</View>
        ))}
      </View>
    ) : null;
  }
  const q = topic.questions.find((x) => x.id === item.anchor);
  if (!q) return null;
  const tried = item.standing !== "notTried";
  return (
    <View style={styles.blocks}>
      <View style={styles.options}>
        {q.options.map((o, i) => {
          const right = shown && o.key === q.correct;
          return (
            <View
              key={o.key}
              accessible={right}
              accessibilityLabel={
                right
                  ? `${o.key}. ${o.text.map((s) => s.text).join("")}, the answer`
                  : undefined
              }
              style={[
                styles.option,
                i > 0 && styles.rule,
                right && styles.right,
              ]}
            >
              <Rich
                spans={[{ text: `${o.key}. ` }, ...o.text]}
                style={[styles.optionText, right && styles.rightText]}
              />
              {right ? <Text style={styles.answer}>Answer ✓</Text> : null}
            </View>
          );
        })}
      </View>
      {!tried ? (
        <Text style={styles.muted}>
          Try it in the note first. Then the answer shows here too.
        </Text>
      ) : shown ? (
        <>
          <View style={styles.why}>
            <Text style={styles.whyHead}>{`Why ${q.correct}`}</Text>
            <Rich spans={q.explanation.whyRight} serif style={styles.whyText} />
          </View>
          <Button
            variant="link"
            label="Hide the answer"
            onPress={() => setShown(false)}
            expanded
            style={styles.left}
          />
        </>
      ) : (
        <Button
          variant="link"
          label="Show the answer"
          onPress={() => setShown(true)}
          expanded={false}
          style={styles.left}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  blocks: { gap: space.md },
  quiet: { gap: space.xs },
  muted: {
    fontFamily: font.ui,
    fontSize: type.caption.size,
    lineHeight: type.caption.line,
    color: color.muted,
  },
  options: {
    borderWidth: 1,
    borderColor: color.border,
    borderRadius: radius.md,
    backgroundColor: color.surface,
    overflow: "hidden",
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
  },
  rule: { borderTopWidth: 1, borderTopColor: color.border },
  right: { backgroundColor: color.tealTint },
  optionText: {
    flex: 1,
    fontFamily: font.ui,
    fontSize: type.label.size,
    lineHeight: type.label.line,
    color: color.ink,
  },
  rightText: { fontFamily: font.uiSemibold },
  answer: {
    fontFamily: font.uiSemibold,
    fontSize: type.small.size,
    color: color.tealText,
  },
  // At the left under the options, as on the board (design pass L2).
  left: { alignSelf: "flex-start" },
  why: { gap: space.xs },
  whyHead: {
    fontFamily: font.uiSemibold,
    fontSize: type.small.size,
    lineHeight: type.small.line,
    color: color.muted,
  },
  whyText: {
    fontSize: type.note.size,
    lineHeight: type.note.line,
    color: color.ink,
  },
});
