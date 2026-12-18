import { useContext, useRef, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useReaderTheme } from '../theme';
import { PeekRoomContext } from './peekRoom';

/** The soft fade where the words are cut: steps of the card's colour, strongest at the cut (as a table that runs on). */
const FADE = [0.15, 0.35, 0.6, 0.85];

/**
 * The peek's words: in the wide card they scroll inside the room it gives them, with a soft fade at the cut while more
 * is below; in the phone's sheet they are as they are.
 */
export function PeekWords({ children, gap }: { children: ReactNode; gap: number }) {
  const t = useReaderTheme();
  const room = useContext(PeekRoomContext);
  const drawn = useRef(0);
  const whole = useRef(0);
  const [below, setBelow] = useState(false);
  if (!room) return <View style={{ gap }}>{children}</View>;
  const cut = room.maxHeight !== undefined;
  const sizes = (y: number) => setBelow(cut && whole.current - drawn.current - y > 1);
  return (
    <View>
      <ScrollView
        style={{ flexGrow: 0, maxHeight: room.maxHeight }}
        contentContainerStyle={{ gap }}
        showsVerticalScrollIndicator
        scrollEventThrottle={32}
        onScroll={(e) => sizes(e.nativeEvent.contentOffset.y)}
        onLayout={(e) => {
          drawn.current = e.nativeEvent.layout.height;
          room.onWords(drawn.current, whole.current);
          sizes(0);
        }}
        onContentSizeChange={(_w, h) => {
          whole.current = h;
          room.onWords(drawn.current, whole.current);
          sizes(0);
        }}
      >
        {children}
      </ScrollView>
      {cut && below ? (
        <View pointerEvents="none" style={styles.fade}>
          {FADE.map((o) => (
            <View key={o} style={[styles.step, { backgroundColor: t.sheet, opacity: o }]} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fade: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  step: { height: 6 },
});
