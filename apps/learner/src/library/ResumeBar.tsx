import { color, font, space, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { leadLabel, type Lead } from './lead';
import { ResumeButton } from './ResumeButton';
import { SectionLine } from './SectionLine';

/** The folded block's height. */
export const RESUME_BAR = 56;

/** The Resume block folded to one line (board LibraryPhoneScrolled): it stays over the list, so Resume is always one tap away. */
export function ResumeBar({ lead, onPress, gutter = 20 }: { lead: Lead; onPress: () => void; gutter?: number }) {
  return (
    <View style={styles.bar}>
      <View style={[styles.row, { paddingHorizontal: gutter }]}>
        <Text style={styles.title} numberOfLines={1}>{lead.title}</Text>
        {lead.time ? <Text style={styles.time}>{lead.time}</Text> : null}
        <ResumeButton small label={lead.action} spoken={leadLabel(lead)} onPress={onPress} />
      </View>
      <SectionLine progress={lead.progress} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { height: RESUME_BAR, backgroundColor: color.pageWarm },
  row: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.md },
  title: { flex: 1, fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: type.body.line, color: color.ink },
  time: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.textSecondary },
});
