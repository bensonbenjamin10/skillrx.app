import { space, type } from '@skillrx/tokens';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

/** A page title and the one line under it: the height every tab's head takes, whatever the tab writes in it. */
export const TAB_HEAD_HEIGHT = type.pageTitle.line + space.xs + type.label.line;

/**
 * The head of a tab's page (Today, Path, Library; boards *WebIsland, *Island): its words start at the page's top and
 * what ends the row (the stage chip) is centred on one line, the same line on every tab. The head is one height on
 * the three tabs, so the first card under it never moves when the doctor changes tab (design pass on PR 61, W1). A
 * line that wraps makes the head taller (a long exam name; Today's line on a narrow tablet); the chip keeps its place
 * beside the first two lines all the same, and nothing makes the head shorter.
 */
export function TabHead({ children, end }: { children: ReactNode; end?: ReactNode }) {
  return (
    <View style={styles.row}>
      <View style={styles.words}>{children}</View>
      {end ? <View style={styles.end}>{end}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: TAB_HEAD_HEIGHT, flexDirection: 'row', alignItems: 'flex-start', gap: space.md },
  words: { flex: 1 },
  end: { height: TAB_HEAD_HEIGHT, justifyContent: 'center' },
});
