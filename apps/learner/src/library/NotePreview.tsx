import type { LibraryNote } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { Button, RxMark } from '@skillrx/ui';
import { useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { PREVIEW_ID } from './NoteRow';
import { previewOf } from './view';

const web = Platform.OS === 'web';
/** The web's pane is capped to the window's height (`AppScreen`): the part of the card that scrolls when that is short. */
const scrolls: object = { overflowY: 'auto' };
/** While that part is cut short: its last lines fade out instead of being cut through, with room to scroll them clear. */
const FADE = 16;
const cut: object = { paddingBottom: FADE, maskImage: `linear-gradient(to bottom, black calc(100% - ${FADE}px), transparent)` };
/** And a keyboard can reach it to scroll (not every browser makes a scroller a tab stop), under a name. */
const reach = { tabIndex: 0 as const, role: 'group' as const, 'aria-label': 'More about this note' };

/**
 * The note chosen in the list, beside it on two columns (boards "Library, tablet" and "Library, web"): where it sits
 * in the book, its time and checks, its sections as a plain numbered list, who reviewed it and when, Rx's line when it
 * is today's topic, and the one button that opens it, which stays in view however short the window. On the web it is a named region whose title is read out when
 * another row is chosen (the apps speak it from the screen), so choosing a row is never silent.
 */
export function NotePreview({ note, part, onOpen }: { note: LibraryNote; part: string | null; onOpen: () => void }) {
  const p = previewOf(note, part);
  // Whether the middle of the card is cut short by the window: its box against what it holds.
  const [box, setBox] = useState(0);
  const [held, setHeld] = useState(0);
  const over = held > box + 1;
  return (
    <View style={styles.card} {...(web ? { role: 'region' as const, 'aria-label': 'The chosen note', nativeID: PREVIEW_ID } : null)}>
      <Text style={styles.small}>{p.kicker}</Text>
      <Text accessibilityRole="header" aria-level={2} style={styles.title} {...(web ? { 'aria-live': 'polite' as const } : null)}>
        {note.title}
      </Text>
      <Text style={styles.meta}>{p.meta}</Text>
      {/* What gives way in a short window: this part scrolls by itself, and the button under it stays in view. */}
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
      <Button label={p.action} onPress={onOpen} accessibilityLabel={`${p.action}: ${note.title}`} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexShrink: 1, backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.xxl, padding: space.xxl, gap: space.md },
  shrinks: { flexShrink: 1 },
  rest: { gap: space.md },
  small: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  title: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink },
  meta: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  sections: { gap: 6, borderTopWidth: 1, borderTopColor: color.border, paddingTop: space.md },
  label: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.textSecondary },
  section: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.text },
  rx: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  rxText: { flex: 1, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
});
