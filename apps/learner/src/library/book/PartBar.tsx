import { color, font, type } from '@skillrx/tokens';
import type { ComponentRef, Ref, RefObject } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BackChevron } from './BackChevron';
import { PartTools } from './PartTools';

export const PART_BAR = 44;

/** A part's bar on one pane (boards PartPhone, PartPhoneShort): back, Find in this part and Sections; its name joins them once the page's own has scrolled away. */
export function PartBar({ title, onBack, onFind, onSections, sections, anchor, findRef }: { findRef?: Ref<ComponentRef<typeof View>>; title: string | null; onBack: () => void; onFind?: () => void; onSections?: () => void; sections: boolean; anchor: RefObject<ComponentRef<typeof View> | null> }) {
  return (
    <View style={styles.bar}>
      <BackChevron onPress={onBack} />
      <Text style={styles.title} numberOfLines={1}>{title}</Text>
      {onSections ? <PartTools ref={anchor} findRef={findRef} sections={sections} onFind={onFind} onSections={onSections} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { height: PART_BAR, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, backgroundColor: color.surface },
  title: { flex: 1, fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: type.body.line, color: color.ink },
});
