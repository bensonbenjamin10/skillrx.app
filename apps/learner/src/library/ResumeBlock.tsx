import { color, font, space, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { leadLabel, type Lead } from './lead';
import { ResumeButton } from './ResumeButton';
import { SectionLine } from './SectionLine';

/**
 * The note she left open, first and largest (boards Main, LibraryUpright, StateLibraryFirst): its name, the section she
 * stopped in, what is left, and Resume, over the note's own sections as one line. On a first visit it is today's note.
 */
export function ResumeBlock({ lead, onPress, gutter = 20, wide, level = 1 }: { lead: Lead; onPress: () => void; gutter?: number; wide?: boolean; level?: 1 | 2 }) {
  return (
    <View style={styles.block}>
      <View style={[styles.words, { paddingHorizontal: gutter }]}>
        <Text style={styles.kicker}>{lead.kicker}</Text>
        <Text accessibilityRole="header" aria-level={level} style={[styles.title, wide && styles.large]}>{lead.title}</Text>
        <View style={[styles.row, wide && styles.low]}>
          <View style={styles.fill}>
            {lead.at ? <Text style={styles.at}>{lead.at}</Text> : null}
            {lead.time ? <Text style={styles.kicker}>{lead.time}</Text> : null}
          </View>
          <ResumeButton label={lead.action} spoken={leadLabel(lead)} onPress={onPress} />
        </View>
      </View>
      <SectionLine progress={lead.progress} />
    </View>
  );
}

const styles = StyleSheet.create({
  block: { backgroundColor: color.pageWarm },
  words: { paddingTop: 14, paddingBottom: 14 },
  kicker: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  title: { fontFamily: font.headingBold, fontSize: type.display.size, lineHeight: type.display.line, letterSpacing: -0.6, color: color.ink },
  large: { fontSize: type.openTitle.size, lineHeight: type.openTitle.line, letterSpacing: -0.9 },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.lg, marginTop: space.sm },
  low: { alignItems: 'flex-end', marginTop: 2 },
  fill: { flex: 1 },
  at: { fontFamily: font.note, fontSize: type.lead.size, lineHeight: type.lead.line, color: color.text },
});
