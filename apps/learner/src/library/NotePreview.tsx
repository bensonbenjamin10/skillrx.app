import type { LibraryNoteRow } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { Button, CloseButton, RxMark } from '@skillrx/ui';
import { useState, type ReactNode } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { bookLine, previewOf } from './view';

const web = Platform.OS === 'web';
/** The preview pane's id on the web, so each row can say which region it controls. */
export const PREVIEW_ID = 'library-preview';
/** The web's pane is capped to the window's height (`AppScreen`): the part of the card that scrolls when that is short. */
const scrolls: object = { overflowY: 'auto' };
/** While that part is cut short: its last lines fade out instead of being cut through, with room to scroll them clear. */
const FADE = 16;
const cut: object = { paddingBottom: FADE, maskImage: `linear-gradient(to bottom, black calc(100% - ${FADE}px), transparent)` };
/** And a keyboard can reach it to scroll (not every browser makes a scroller a tab stop), under a name. */
const reach = { tabIndex: 0 as const, role: 'group' as const, 'aria-label': 'More about this note' };

/**
 * The note chosen in the list, beside it on two columns (boards LibNoteTablet, LibNoteSectionsWeb; rule 3): where it
 * sits ("Part 5 · Section 2"), the book's chapter as printed ("From the book: Ch 128 · Infective Endocarditis · pp
 * 1022–1033"), its time and checks with High yield, its sections, who reviewed it, Rx's line when it is today's topic,
 * and the one button that opens it, which stays in view however short the window. ✕ (or Esc) goes back to the
 * overview. At the daily limit `limit` (R1-179, rule 4) stands where Open was. On the web it is a named region whose title is read out when another row is chosen.
 */
export function NotePreview({ note, onOpen, onClose, limit }: { note: LibraryNoteRow; onOpen: () => void; onClose: () => void; limit?: ReactNode }) {
  const p = previewOf(note, null);
  const [box, setBox] = useState(0);
  const [held, setHeld] = useState(0);
  const over = held > box + 1;
  const where = [note.part > 0 ? `Part ${note.part}` : null, note.section !== null ? `Section ${note.section}` : null].filter(Boolean).join(' · ');
  return (
    <View style={styles.card} {...(web ? { role: 'region' as const, 'aria-label': 'The chosen note', nativeID: PREVIEW_ID } : null)}>
      <View style={styles.top}>
        <Text style={styles.small}>{where || `Ch ${note.chapter.number}`}</Text>
        <View style={styles.x}>
          <CloseButton onPress={onClose} accessibilityLabel="Close the preview" inset={0} />
        </View>
      </View>
      <Text accessibilityRole="header" aria-level={2} style={styles.title} {...(web ? { 'aria-live': 'polite' as const } : null)}>
        {note.title}
      </Text>
      <Text style={styles.small}>{bookLine(note)}</Text>
      <View style={styles.metaRow}>
        <Text style={styles.meta}>{p.meta}</Text>
        {note.highYield ? (
          <View style={styles.tag}>
            <Text style={styles.tagText}>High yield</Text>
          </View>
        ) : null}
      </View>
      <View onLayout={web ? (e) => setBox(e.nativeEvent.layout.height) : undefined} style={[styles.shrinks, web ? scrolls : null, web && over ? cut : null]} {...(web && over ? reach : null)}>
        <View onLayout={web ? (e) => setHeld(e.nativeEvent.layout.height) : undefined} style={styles.rest}>
          {note.sections.length ? (
            <View style={styles.sections}>
              <Text style={styles.label}>In this note</Text>
              {note.sections.map((s, i) => (
                <Text key={`${i}-${s}`} style={styles.section}>{`${i + 1}. ${s}`}</Text>
              ))}
            </View>
          ) : null}
          {p.reviewed ? <Text style={styles.small}>{p.reviewed}</Text> : null}
          {p.rx ? (
            <View style={styles.rx}>
              <RxMark size={24} />
              <Text style={styles.rxText}>{p.rx}</Text>
            </View>
          ) : null}
        </View>
      </View>
      {limit ?? <Button label={p.action} onPress={onOpen} accessibilityLabel={`${p.action}: ${note.title}`} />}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexShrink: 1, backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.xxl, padding: space.xxl, gap: space.md },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 32 },
  x: { width: 44, height: 44, marginRight: -space.md, marginVertical: -6 },
  shrinks: { flexShrink: 1 },
  rest: { gap: space.md },
  small: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  title: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm, flexWrap: 'wrap' },
  meta: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  tag: { paddingHorizontal: 6, paddingVertical: 1, borderRadius: radius.xs, backgroundColor: color.frame },
  tagText: { fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line, color: color.muted },
  sections: { gap: 6, borderTopWidth: 1, borderTopColor: color.border, paddingTop: space.md },
  label: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.textSecondary },
  section: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.text },
  rx: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  rxText: { flex: 1, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
});
