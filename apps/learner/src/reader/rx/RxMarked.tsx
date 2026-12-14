import type { ReactNode } from 'react';
import { Platform, Text, type TextProps, type TextStyle } from 'react-native';
import { useReaderTheme } from '../theme';
import { markWords, type PartMark } from './noteMarks';
import { RxMarkStart } from './RxMarkStart';

const WEB = Platform.OS === 'web';
/** The platform can colour the line under a mark. */
const LINED = Platform.OS !== 'android';
const WEB_LINE = { textDecorationThickness: 2, textUnderlineOffset: 4, textDecorationSkipInk: 'none' } as TextStyle;

/**
 * Words of the note that Rx marked (boards Rx2ShowPhone, Rx2AnswerTablet): Rx's tint and its 2 px line under them, on the overlay,
 * never in the doctor's own highlights. Each mark's number stands beside the note, level with the line its words begin
 * on (placed by `RxMarkStart` on the web and by the text's own lines in the apps, `useMarkLines`; `RxLaneNumbers` draws it): no number is in the line. The step Rx is
 * on is lit; the others keep a quiet line and an outlined number. (A whole row, table, list, picture or box is not drawn here: it
 * gets a ring, `RxRing`.) The line is an underline, 2 px on the web (an edge under the run would be painted over by
 * the tint of the line below it, wherever a mark wraps). Android cannot colour an underline apart from its text, and a
 * line in the text's colour reads as the doctor's own emphasis, so there the number and the tint carry the mark. On the
 * web the run carries its stored words in `data-rxtext`, so a selection in it is read whole and the numbers are not
 * counted (`domSelection.ts`). `kept`: the doctor has kept these words, so they are on the doctor's yellow, with Rx's
 * line and number still over it until Rx is done (board KeepSomePhone).
 */
export function RxMarked({ marks, starts, text, kept, children }: { marks: readonly PartMark[]; starts: readonly PartMark[]; text: string; kept?: boolean; children: ReactNode }) {
  const t = useReaderTheme();
  const line: TextStyle | null = LINED ? { textDecorationLine: 'underline', textDecorationColor: marks.some((m) => m.on) ? t.teal : t.tealLine } : null;
  const stored = WEB ? ({ dataSet: { rxtext: text } } as TextProps) : null;
  return (
    <Text {...stored} style={[line, line && WEB ? WEB_LINE : null, kept ? { backgroundColor: t.keptWash } : marks.some((m) => m.on) ? { backgroundColor: t.tealTint } : null]}>
      {WEB ? starts.map((m) => <RxMarkStart key={m.n} mark={m} words={markWords(text)} />) : null}
      {children}
    </Text>
  );
}
