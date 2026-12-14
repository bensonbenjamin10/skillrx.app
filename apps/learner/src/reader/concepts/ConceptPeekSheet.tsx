import { Sheet } from '@skillrx/ui';
import { useMemo, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useReaderTheme } from '../theme';
import { PeekRoomContext } from './peekRoom';

/** No scrim (board LinkPeekPhone): the term stays seen, tinted, above the sheet; a tap on the note closes it. */
const CLEAR = 'rgba(0,0,0,0)';
/** The sheet's own frame round its content: the handle above, the padding below. */
const CHROME = 44;
/** The words never get less than this: a few lines of the definition. */
const LEAST_WORDS = 120;

/**
 * A phone's peek: the one `Sheet` from the bottom, its content drawing its own ✕ beside "Concept". `maxHeight`: the room
 * under the term. Where the whole peek ("Also in" with it) is taller, its words scroll in what is left, as the wide
 * card's do (`PeekWords`), so the term stays in sight and the buttons stay on the sheet.
 */
export function ConceptPeekSheet({ open, maxHeight, onClose, onDismiss, children }: { open: boolean; maxHeight?: number; onClose: () => void; onDismiss?: () => void; children: ReactNode }) {
  const t = useReaderTheme();
  const [card, setCard] = useState(0);
  const [text, setText] = useState({ drawn: 0, whole: 0 });
  const rest = card - text.drawn;
  const fits = maxHeight === undefined || card <= 0 || text.whole <= 0 || rest + text.whole <= maxHeight - CHROME;
  const words = fits ? undefined : Math.max(LEAST_WORDS, maxHeight! - CHROME - rest);
  const room = useMemo(() => ({ maxHeight: words, onTail: () => {}, onWords: (drawn: number, whole: number) => setText((s) => (s.drawn === drawn && s.whole === whole ? s : { drawn, whole })) }), [words]);
  return (
    <Sheet open={open} onClose={onClose} onDismiss={onDismiss} ownClose closeLabel="Close" accessibilityLabel="Concept" colors={{ surface: t.sheet, scrim: CLEAR, handle: t.control, close: t.secondary }}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <PeekRoomContext.Provider value={room}>
          <View onLayout={(e) => setCard(e.nativeEvent.layout.height)}>{children}</View>
        </PeekRoomContext.Provider>
      </ScrollView>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  scroll: { flexShrink: 1 },
  content: { paddingTop: 4 },
});
