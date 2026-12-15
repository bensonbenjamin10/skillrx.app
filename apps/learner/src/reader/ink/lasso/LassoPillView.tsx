import { font, radius, type } from '@skillrx/tokens';
import { RxMark, useFontScale, useReaderLayout } from '@skillrx/ui';
import { useState, useSyncExternalStore } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../../theme';
import { InkPainter } from '../InkPainter';
import type { Signal } from '../pen/store';
import { LASSO_COPY, LASSO_PILL_NAME, lassoWords, type LassoAction } from './caught';
import type { LassoShown } from './useLasso';

/** Line drawings in a 20 px box for the pill's actions (PenLassoStates): the bin, a card, a page turning to text. */
const GLYPHS: Record<Exclude<LassoAction, 'ask'>, readonly string[]> = {
  delete: ['M4 5.5H16', 'M8 5.5V3.8H12V5.5', 'M5.5 5.5L6.4 16.5H13.6L14.5 5.5', 'M8.6 8.5V13.5M11.4 8.5V13.5'],
  card: ['M3.5 5H16.5V15H3.5Z', 'M6.5 8.5H13.5M6.5 11.5H11'],
  text: ['M5 3.5H12L15 6.5V16.5H5Z', 'M12 3.5V6.5H15', 'M7.5 10H12.5M7.5 13H11'],
};
/** 0 6px 20px in the theme's own shade, as the selection pill. */
const SHADOW = { shadowOpacity: 1, shadowRadius: 20, shadowOffset: { width: 0, height: 6 } } as const;

/**
 * The lasso's pill (R1-169; Decision Log D-78; boards PenLassoTablet, PenLassoPhoneMarks, PenLassoStates): one dark pill
 * docked at the foot of the note, in the reader's pill slot, as the selection pill is. Ask Rx leads with the Rx mark and
 * always keeps its words; the others give way to their icons where the room runs out (`lassoWords`), each still named
 * for a screen reader. Shown only while a loop that caught her ink or marks is on the note.
 */
export function LassoPillView({ shown, onAction }: { shown: Signal<LassoShown | null>; onAction: (a: LassoAction) => void }) {
  const t = useReaderTheme();
  const s = useSyncExternalStore(shown.subscribe, shown.get);
  const [slot, setSlot] = useState(0);
  const fontScale = useFontScale();
  const { markLane } = useReaderLayout();
  const actions = s?.pill.kind === 'actions' ? s.pill.actions : null;
  const words = actions ? lassoWords(actions, slot, fontScale) : null;
  return (
    <View pointerEvents="box-none" style={[styles.layer, { left: -markLane }]} onLayout={(e) => setSlot(e.nativeEvent.layout.width)}>
      {actions && words && slot > 0 ? (
        <View accessibilityRole="toolbar" accessibilityLabel={LASSO_PILL_NAME} style={[styles.pill, { backgroundColor: t.float, borderColor: t.floatEdge, shadowColor: t.floatShadow, ...SHADOW }]}>
          {actions.map((a) => {
            const word = words.has(a) ? LASSO_COPY[a].word : null;
            const ask = a === 'ask';
            return (
              <Pressable
                key={a}
                accessibilityRole="button"
                accessibilityLabel={LASSO_COPY[a].name}
                onPress={() => onAction(a)}
                style={({ pressed }) => [styles.action, ask ? [styles.ask, { backgroundColor: t.teal }] : word ? styles.other : styles.icon, pressed && { backgroundColor: t.floatPressed }]}
              >
                {ask ? <RxMark size={28} tint={t.teal} onTint={t.onAccent} /> : <InkPainter lines={GLYPHS[a].map((d, i) => ({ key: `${a}${i}`, d, colour: t.onFloat, width: 1.6, highlighter: false }))} width={20} height={20} />}
                {word ? <Text style={[ask ? styles.askText : styles.text, { color: ask ? t.onAccent : t.onFloat }]}>{word}</Text> : null}
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  // Over the whole slot, the pill at its foot, centred on the column; it takes no touch but its own.
  layer: { position: 'absolute', top: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'flex-end' },
  pill: { height: 52, padding: 3, borderWidth: 1, borderRadius: radius.pill, flexDirection: 'row', alignItems: 'center', gap: 2, elevation: 10 },
  action: { height: 44, borderRadius: radius.pill, flexDirection: 'row', alignItems: 'center', gap: 8 },
  ask: { paddingLeft: 8, paddingRight: 14 },
  other: { paddingHorizontal: 12 },
  icon: { width: 44, justifyContent: 'center' },
  askText: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line },
  text: { fontFamily: font.uiMedium, fontSize: type.label.size, lineHeight: type.label.line },
});
