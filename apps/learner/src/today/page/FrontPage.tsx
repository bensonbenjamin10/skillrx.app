import type { TodayPage } from '@skillrx/contracts';
import { color, font, openNotes, type } from '@skillrx/tokens';
import type { TodayLayout } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import type { Arrival } from './arrive';
import { Bones } from './Bones';
import { FeverChart } from './FeverChart';
import { PageLead } from './PageLead';

/** The one note whose figure is drawn on its open page: every doctor's first. */
const FEVER = 'fever-of-unknown-origin';

export interface FrontNote {
  slug: string;
  title: string;
  sections: readonly string[];
  /** Its first words; null for a note still ahead (tomorrow's), which says `line` in their place. */
  page: TodayPage | null;
  line: string | null;
}

/** The face of the page in front: its title, its first words being marked, then its figure or what else is in it. A picture of a page: its type keeps its size. */
export function FrontPage({ note, at, arrival }: { note: FrontNote; at: TodayLayout; arrival: Arrival }) {
  const width = at.page.width - at.page.padX * 2;
  const lead = note.page?.lead ?? [];
  return (
    <View style={[styles.face, { paddingHorizontal: at.page.padX, paddingTop: at.page.padY }]}>
      <Text allowFontScaling={false} numberOfLines={2} style={[styles.title, at.large && styles.titleLarge, note.page?.left ? styles.beside : null]}>{note.title}</Text>
      <View style={styles.rule} />
      {lead.length ? <PageLead lead={lead} mark={arrival.mark} width={width} large={at.large} lines={!at.large ? undefined : at.overlap > 0 && note.slug === FEVER ? 3 : 4} /> : null}
      {note.line ? <Text allowFontScaling={false} style={styles.line}>{note.line}</Text> : null}
      {lead.length && note.slug === FEVER ? (
        <View style={styles.figure}><FeverChart draw={arrival.draw} width={width} /></View>
      ) : lead.length && note.sections[1] ? (
        <Text allowFontScaling={false} numberOfLines={1} style={[styles.next, at.large && styles.nextLarge]}>{note.sections[1]}</Text>
      ) : null}
      <Bones n={7} />
      {note.page?.left ? (
        <View style={styles.tab}>
          <Svg width={22} height={38}><Path d="M0 0H22V38L11 29L0 38Z" fill={color.ink} /></Svg>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  face: { flex: 1, overflow: 'hidden', borderRadius: 14 },
  title: { fontFamily: font.heading, fontSize: type.headline.size, lineHeight: type.headline.line, color: color.ink },
  titleLarge: { fontSize: type.pageTitle.size, lineHeight: type.pageTitle.line },
  beside: { paddingRight: 30 },
  rule: { width: 52, height: 4, marginTop: 9, marginBottom: 11, borderRadius: 2, backgroundColor: color.ink },
  line: { fontFamily: font.note, fontSize: type.lead.size, lineHeight: type.lead.line, color: color.textSecondary },
  figure: { marginTop: 14 },
  next: { marginTop: 16, fontFamily: font.heading, fontSize: type.lead.size, lineHeight: type.lead.line, color: color.ink },
  nextLarge: { fontSize: type.title.size, lineHeight: type.title.line },
  tab: { position: 'absolute', top: 0, right: 18 },
});
export const PAGE_EDGE = { borderRadius: 14, backgroundColor: color.surface, borderWidth: 1, borderColor: color.pageBorder, boxShadow: `0px 10px 26px ${openNotes.shadow}` } as const;
