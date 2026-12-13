import type { ReactNode } from 'react';
import { Platform, Text, type TextProps, type TextStyle } from 'react-native';
import { useReaderTheme } from '../theme';
import type { PartMark } from './noteMarks';
import { RxNoteNumber } from './RxNoteNumber';

const WEB = Platform.OS === 'web';
const WEB_LINE = { textDecorationThickness: 2, textUnderlineOffset: 4, textDecorationSkipInk: 'none' } as TextStyle;

/**
 * Words of the note that Rx marked (boards Rx2ShowPhone, Rx2AnswerTablet): Rx's tint, its 2 px line under them and the
 * mark's number before them, on the overlay, never in the doctor's own highlights. The step Rx is on is lit; the others
 * keep a quiet line and an outlined number. The line is an underline, 2 px on the web (an edge under the run would be
 * painted over by the tint of the line below it, wherever a mark wraps); the apps colour it where the platform can.
 * On the web the run carries its stored words in `data-rxtext`, so a selection in it is read whole and the number is
 * not counted (`domSelection.ts`).
 */
export function RxMarked({ mark, text, children }: { mark: PartMark; text: string; children: ReactNode }) {
  const t = useReaderTheme();
  const line = mark.on ? t.teal : t.tealLine;
  const look: TextStyle = { textDecorationLine: 'underline', textDecorationColor: line };
  const stored = WEB ? ({ dataSet: { rxtext: text } } as TextProps) : null;
  return (
    <Text {...stored} style={[look, WEB ? WEB_LINE : null, mark.on ? { backgroundColor: t.tealTint } : null]}>
      {mark.badge ? <RxNoteNumber mark={mark} /> : null}
      {mark.badge ? ' ' : null}
      {children}
    </Text>
  );
}
