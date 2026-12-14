import { font, type } from '@skillrx/tokens';
import { Button, CloseButton } from '@skillrx/ui';
import { useContext, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Rich } from '../blocks/Rich';
import { readerButtons, readerQuietButtons, useReaderTheme } from '../theme';
import type { ConceptPeek, ConceptStanding } from '@skillrx/contracts';
import { PeekRoomContext } from './peekRoom';
import { PeekWords } from './PeekWords';
import { CARD_COPY } from './cardLines';
import { InYourCards } from './InYourCards';
import { captionOf, keyLine, recordLine, secondLabel, taughtIn, type SecondButton } from './peek';

export interface PeekActions {
  onClose: () => void;
  /** Open in note, or Go to section. */
  onSecond: () => void;
  onPlans: () => void;
  /** Save as card (R1-20b): "In your cards ✓" once it is hers. */
  save?: { saved: boolean; busy: boolean; onPress: () => void; /** Found at save to have no home now: the buttons give way to a line. */ gone?: boolean };
}

/**
 * What a concept's peek says (boards LinkPeek*, LinkStates), the same in the phone's sheet and the wide card: "Concept"
 * and ✕; the name; her record with it; the definition (at most 200 characters, always whole: it comes with the note, so
 * it is there offline); where it is taught, and where else it comes up (`also`); then Save as card beside the second button. Under the buttons the phone says
 * "You'll come back to this spot."; a line that explains a stop (limit, not in her book, offline) shows at every size.
 * Last, what Save as card said (`toast`: "Card added. First review tomorrow." with Undo, or why it was not made).
 */
export function ConceptPeekBody({ peek, standing, button, wide, keys = false, also, toast, actions }: { peek: ConceptPeek; standing: ConceptStanding; button: SecondButton; wide: boolean; keys?: boolean; also?: ReactNode; toast?: ReactNode; actions: PeekActions }) {
  const t = useReaderTheme();
  const record = recordLine(standing);
  const second = secondLabel(button);
  const caption = captionOf(button);
  const { save } = actions;
  const room = useContext(PeekRoomContext);
  return (
    <View style={styles.body}>
      <View style={styles.head}>
        <Text style={[styles.kicker, { color: t.muted }]}>Concept</Text>
        <Text accessibilityRole="header" aria-level={2} style={[wide ? styles.name : styles.nameSheet, { color: t.ink }]}>{peek.name}</Text>
        <CloseButton onPress={actions.onClose} accessibilityLabel="Close" inset={0} color={t.secondary} />
      </View>
      <PeekWords gap={12}>
      {record ? (
        <View style={styles.record}>
          {record.look === 'missed' ? <View style={[styles.dot, { backgroundColor: t.amber }]} /> : record.look === 'right' ? <Text style={[styles.tick, { color: t.secondary }]}>✓</Text> : null}
          <Text style={record.look === 'missed' ? [styles.recordText, { color: t.ink }] : [styles.recordQuiet, { color: t.secondary }]}>{record.text}</Text>
        </View>
      ) : null}
      <Rich spans={peek.definition} serif style={[styles.definition, { color: t.body }]} />
      <Text style={[styles.taught, { color: t.muted }]} onLayout={room ? (e) => room.onTail(e.nativeEvent.layout.y) : undefined}>
        Taught in <Text style={[styles.place, { color: t.ink }]}>{taughtIn(peek)}</Text>
      </Text>
      {also}
      </PeekWords>
      {save?.gone ? (
        <Text style={[styles.caption, { color: t.muted }]}>{CARD_COPY.noHome}</Text>
      ) : (
        <>
          <View style={styles.buttons}>
            {save?.saved ? <InYourCards style={styles.half} /> : save ? <Button variant="secondary" size="md" label="Save as card" busy={save.busy} onPress={save.onPress} colors={readerQuietButtons(t)} style={styles.half} /> : null}
            {second ? <Button variant="primary" size="md" label={second} disabled={button.kind === 'tomorrow' || button.kind === 'offline'} onPress={actions.onSecond} colors={readerButtons(t)} style={styles.half} /> : null}
          </View>
          {caption.stop || !wide ? <Text style={[styles.caption, { color: t.muted }]}>{caption.text}</Text> : null}
          {button.kind === 'tomorrow' ? <Button variant="link" label="See plans" onPress={actions.onPlans} colors={readerButtons(t)} /> : null}
        </>
      )}
      {keys ? <Text style={[styles.keys, { color: t.muted }]}>{keyLine(save?.gone ? { kind: 'none' } : button, !!save && !save.saved && !save.gone)}</Text> : null}
      {toast ? <View style={styles.toast}>{toast}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  body: { gap: 12 },
  // The ✕ is 44 square at the head's top right: the words stop short of it.
  head: { minHeight: 44, paddingRight: 48, justifyContent: 'center', gap: 2 },
  kicker: { fontFamily: font.uiMedium, fontSize: type.small.size, lineHeight: type.small.line },
  name: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line },
  // The phone's sheet (board LinkPeekPhone): 20, so a name such as "Culture-negative endocarditis" is one line at 390.
  nameSheet: { fontFamily: font.heading, fontSize: type.headline.size, lineHeight: type.headline.line },
  record: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: -4 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  tick: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line },
  // Ink semibold is for "Missed in N questions" only; a count of right answers is grey regular.
  recordText: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line },
  recordQuiet: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
  definition: { fontFamily: font.note, fontSize: type.note.size, lineHeight: type.note.line - 2 },
  taught: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
  place: { fontFamily: font.uiSemibold },
  buttons: { flexDirection: 'row', gap: 12, marginTop: 4 },
  half: { flex: 1 },
  keys: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, textAlign: 'center' },
  // Takes no room until it says something: the body's gap is undone here and given back by the line itself (`TOAST_GAP`).
  toast: { marginTop: -12 },
  caption: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, textAlign: 'center' },
});
