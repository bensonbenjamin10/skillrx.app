import type { SavedItem } from "@skillrx/contracts";
import { color, readerTheme } from "@skillrx/tokens";
import { router } from "expo-router";

/** The phone sheet of an opened saved item wears the note's paper (board SavedQuestionOpenPhone). */
export const CREAM = {
  surface: readerTheme.paper.page,
  scrim: color.scrim,
  handle: color.control,
  close: color.textSecondary,
};
/** Open in note: at the block she saved in, or at the note's start once the note has changed (rule 7). */
export const openNote = (i: SavedItem) =>
  router.push({
    pathname: "/topic/[slug]",
    params:
      i.state === "changed"
        ? { slug: i.topic.slug }
        : {
            slug: i.topic.slug,
            at: i.kind === "section" ? (i.fromBlock ?? i.anchor) : i.anchor,
          },
  });

