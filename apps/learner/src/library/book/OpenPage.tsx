import type { LibraryNoteRow } from '@skillrx/contracts';
import { color, font, numerals, readerTheme, space, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { useMemo, type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SectionWords } from '../saved/SectionWords';
import { bookLine, reviewedLine } from '../view';
import { ResumeButton } from '../ResumeButton';
import { LibraryBones } from '../LibraryBones';
import { OPEN_PAGE_ID, openingOf, openNote } from './openPage';
import { titleParts } from './show';
import { Tick } from './Tick';
import { useOpenNote } from './useOpenNote';

const web = Platform.OS === 'web';

/**
 * The third pane (boards LibrarySide, LibraryWeb, LibraryUltraSide): the note itself, open where she would go on. Its
 * name, one button, its sections with what is read and what is left (each opens the note there), then the first lines of
 * the section she is in. It is a look, not a way to read: about a screen of it, and no reading time. At the daily limit
 * (`limit`, board LibrarySideLimit) it keeps its name and sections and never shows the text.
 */
export function OpenPage({ note, kicker, onOpen, limit }: { note: LibraryNoteRow; kicker: string | null; onOpen: (at?: string) => void; limit: ReactNode }) {
  const read = useOpenNote(note, !!limit);
  const { sections, at } = useMemo(() => openNote(note, read.note?.blocks ?? null, read.note?.place ?? null), [note, read.note]);
  const here = sections[at];
  const text = useMemo(() => (read.note ? openingOf(read.note.blocks, here?.blockId ?? null) : []), [read.note, here?.blockId]);
  const { name, about } = titleParts(note.title);
  const begun = note.minutesLeft !== null && note.state !== 'read';
  const action = note.state === 'read' ? 'Read again' : begun ? 'Resume' : 'Read';
  const time = begun ? `${note.minutesLeft} min left` : `${note.minutes} min`;
  return (
    <View {...(web ? { nativeID: OPEN_PAGE_ID } : null)}>
      {kicker ? <Text style={styles.kicker}>{kicker}</Text> : null}
      <Text accessibilityRole="header" aria-level={2} style={styles.title} {...(web ? { 'aria-live': 'polite' as const } : null)}>{name}</Text>
      {about ? <Text style={styles.about}>{about}</Text> : null}
      {limit ? (
        <View style={styles.limit}>{limit}</View>
      ) : (
        <View style={styles.start}>
          <ResumeButton label={action} spoken={`${action}: ${note.title}, ${time}`} onPress={() => onOpen()} />
          <Text style={styles.kicker}>{time}</Text>
        </View>
      )}
      {sections.map((s, i) => {
        const mine = begun && i === at;
        return (
          <Pressable
            key={`${i}-${s.title}`}
            accessibilityRole="button"
            accessibilityLabel={`${s.title}. ${s.read ? 'Read' : s.minutes !== null ? `${s.minutes} min${mine ? ' left. You stopped here' : ''}` : 'Section'}.`}
            accessibilityHint="Opens the note at this section"
            onPress={() => onOpen(s.blockId ?? undefined)}
            style={({ pressed }) => [styles.section, pressed && styles.pressed]}
          >
            <Text style={[styles.sectionName, s.read && styles.quiet, mine && styles.bold]}>{s.title}</Text>
            {s.read ? <Tick /> : s.minutes !== null ? <Text style={[styles.minutes, mine && styles.mine]}>{`${s.minutes} min`}</Text> : null}
          </Pressable>
        );
      })}
      {limit ? null : read.failed ? (
        <View style={styles.words}>
          <Text style={styles.small}>Couldn’t show the note’s first lines here.</Text>
          <Button variant="link" label="Try again" onPress={read.retry} style={styles.link} />
        </View>
      ) : read.note ? (
        <View style={styles.words}>
          {here ? <Text accessibilityRole="header" aria-level={3} style={styles.heading}>{here.title}</Text> : null}
          <SectionWords blocks={text} anchor="" />
          <Button variant="link" label="Keep reading" accessibilityLabel={`Keep reading ${name}`} onPress={() => onOpen(begun ? undefined : here?.blockId ?? undefined)} style={styles.link} />
        </View>
      ) : (
        <View style={styles.words}>
          <LibraryBones kind="lines" label="Loading the note" />
        </View>
      )}
      <Text style={styles.small}>{bookLine(note)}</Text>
      {reviewedLine(note) ? <Text style={styles.small}>{reviewedLine(note)}</Text> : null}
    </View>
  );
}

const rule = readerTheme.paper.border;

const styles = StyleSheet.create({
  kicker: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  title: { fontFamily: font.headingBold, fontSize: type.openTitle.size, lineHeight: type.openTitle.line, letterSpacing: -0.9, color: color.ink },
  about: { marginTop: 2, fontFamily: font.note, fontSize: type.lead.size, lineHeight: type.lead.line, color: color.text },
  start: { flexDirection: 'row', alignItems: 'center', gap: space.lg, marginTop: 14, marginBottom: space.xl },
  limit: { marginTop: 14, marginBottom: space.xl },
  section: { minHeight: 46, flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm, borderTopWidth: 1, borderTopColor: rule },
  pressed: { opacity: 0.7 },
  sectionName: { flex: 1, fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line, color: color.ink },
  quiet: { color: color.muted },
  bold: { fontFamily: font.uiSemibold },
  minutes: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted, ...numerals },
  mine: { fontFamily: font.uiSemibold, color: color.tealText },
  words: { gap: space.sm, paddingTop: space.lg, marginBottom: space.md, borderTopWidth: 1, borderTopColor: rule },
  heading: { fontFamily: font.headingBold, fontSize: type.paneTitle.size, lineHeight: type.paneTitle.line, letterSpacing: -0.4, color: color.ink },
  link: { alignSelf: 'flex-start', marginLeft: -space.sm },
  small: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
});
