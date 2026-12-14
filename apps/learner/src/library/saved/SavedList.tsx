import { router } from "expo-router";
import type { SavedItem, SavedListResponse } from "@skillrx/contracts";
import { color, font, space, type } from "@skillrx/tokens";
import { Skeleton, StatePanel } from "@skillrx/ui";
import { StyleSheet, Text, View } from "react-native";
import { noAnswerCopy, type LoadFailure } from "../../states/failure";
import {
  emptyOf,
  hiddenLine,
  labelOf,
  shownItems,
  type SavedFilter,
  type SavedKindPick,
} from "./model";
import { SavedChips } from "./SavedChips";
import { SavedRow } from "./SavedRow";

interface Props {
  list: SavedListResponse | null;
  failure: LoadFailure | null;
  onRetry: () => void;
  filter: SavedFilter;
  onLabel: (id: string | null) => void;
  onKind: (k: SavedKindPick | null) => void;
  onClear: () => void;
  onOpen: (item: SavedItem) => void;
  /** Two columns: the item the pane shows. */
  selected?: string | null;
  onToday: (() => void) | null;
}

const BONE = [
  { h: 12, w: "40%" as const },
  { h: 16, w: "70%" as const },
  { h: 12, w: "30%" as const },
];

/**
 * Library › Saved under its field (boards SavedLibrary*, SavedStates, SavedMoreStatesList): the chips, the rows, the
 * hidden line, and every state: loading, couldn't load, nothing saved yet, all hidden, a label with nothing in it,
 * filters that leave nothing, words that match nothing.
 */
export function SavedList({
  list,
  failure,
  onRetry,
  filter,
  onLabel,
  onKind,
  onClear,
  onOpen,
  selected,
  onToday,
}: Props) {
  if (!list && failure) {
    const none = noAnswerCopy(failure);
    return none ? (
      <StatePanel
        announce="status"
        title={none.title}
        body={none.body}
        actions={[{ label: none.action, onPress: onRetry }]}
      />
    ) : (
      <StatePanel
        title="Couldn’t load your saved items"
        body="Something went wrong on our side. What you saved is safe."
        actions={[{ label: "Try again", onPress: onRetry }]}
      />
    );
  }
  if (!list)
    return (
      <View style={styles.list} accessibilityLabel="Loading your saved items">
        {[0, 1, 2].map((i) => (
          <View key={i} style={styles.bone}>
            <Skeleton bones={BONE} label="" gap={space.sm} />
          </View>
        ))}
      </View>
    );
  const empty = emptyOf(list, filter);
  if (empty?.kind === "none")
    return (
      <StatePanel
        title="Nothing saved yet"
        body="Select text in a note and tap Save section, or save a question from its explanation. It lands here with your own label."
        actions={
          onToday
            ? [
                {
                  label: "Open today’s note",
                  onPress: onToday,
                  kind: "secondary",
                },
              ]
            : []
        }
      />
    );
  if (empty?.kind === "allHidden")
    return (
      <StatePanel
        title="Your saved items are hidden for now"
        body="The notes they are from are being corrected. They come back with your lines and labels."
      />
    );
  const rows = shownItems(list.items, filter);
  const hidden = hiddenLine(list.hidden);
  return (
    <View style={styles.root}>
      <SavedChips
        items={list.items}
        labels={list.labels}
        filter={filter}
        onLabel={onLabel}
        onKind={onKind}
        onEdit={() => router.push("/library/labels")}
      />
      {empty ? (
        <StatePanel
          level={2}
          announce="status"
          title={empty.title}
          body={empty.kind === "words" ? undefined : empty.body}
          actions={
            empty.kind === "filters"
              ? [
                  {
                    label: "Clear filters",
                    onPress: onClear,
                    kind: "secondary",
                  },
                ]
              : []
          }
        />
      ) : (
        <View style={styles.list}>
          {rows.map((i) => (
            <SavedRow
              key={i.id}
              item={i}
              label={labelOf(list.labels, i.labelId)}
              onPress={() => onOpen(i)}
              selected={selected === undefined ? undefined : selected === i.id}
            />
          ))}
        </View>
      )}
      {hidden ? <Text style={styles.hidden}>{hidden}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: space.lg },
  list: { gap: space.sm },
  bone: {
    padding: space.lg,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: color.border,
    backgroundColor: color.surface,
  },
  hidden: {
    paddingHorizontal: space.xs,
    fontFamily: font.ui,
    fontSize: type.caption.size,
    lineHeight: type.caption.line,
    color: color.muted,
  },
});
