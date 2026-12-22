import type { LibraryHome } from '@skillrx/contracts';
import { color, font, numerals, space, type } from '@skillrx/tokens';
import type { ComponentRef, RefObject } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PartTools } from './book/PartTools';
import { partLine, partTitle, type Show } from './book/show';
import { ShowTabs } from './book/ShowTabs';

/** Over the notes beside the parts (boards LibraryUpright, LibrarySide): the part's name, how much of it is read, Sections, and the filter. It stays while they scroll. */
export function NotesHead({ part, show, onShow, gutter, sections, onSections, anchor }: { part: LibraryHome['parts'][number] | null; show: Show; onShow: (s: Show) => void; gutter: number; sections: boolean; onSections?: () => void; anchor: RefObject<ComponentRef<typeof View> | null> }) {
  return (
    <View>
      <View style={[styles.row, { paddingLeft: gutter, paddingRight: gutter - 12 }]}>
        {part ? <Text accessibilityRole="header" aria-level={1} style={styles.title}>{partTitle(part)}</Text> : <Text style={styles.title}> </Text>}
        {part ? <Text style={styles.line}>{partLine(part.number, part.counts, true)}</Text> : null}
        <View style={styles.tools}>{onSections && sections ? <PartTools ref={anchor} sections onSections={onSections} /> : null}</View>
      </View>
      <ShowTabs show={show} onShow={onShow} gutter={gutter} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: space.sm, paddingTop: 10 },
  title: { flex: 1, fontFamily: font.headingBold, fontSize: type.paneTitle.size, lineHeight: type.paneTitle.line, letterSpacing: -0.4, color: color.ink },
  line: { paddingTop: 8, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted, ...numerals },
  // The button's target is taller than the title's line: it takes no more of the row than the line.
  tools: { width: 44, height: type.paneTitle.line, marginTop: -4 },
});
