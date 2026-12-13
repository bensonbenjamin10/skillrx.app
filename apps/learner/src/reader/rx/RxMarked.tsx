import { Fragment, type ReactNode } from 'react';
import { Platform, Text, type TextProps, type TextStyle } from 'react-native';
import { useReaderTheme } from '../theme';
import type { PartMark } from './noteMarks';
import { RxNoteNumber } from './RxNoteNumber';

const WEB = Platform.OS === 'web';
/** The platform can colour the line under a mark. */
const LINED = Platform.OS !== 'android';
const WEB_LINE = { textDecorationThickness: 2, textUnderlineOffset: 4, textDecorationSkipInk: 'none' } as TextStyle;

/**
 * Words of the note that Rx marked (boards Rx2ShowPhone, Rx2AnswerTablet): Rx's tint, its 2 px line under them and each
 * mark's number where it begins, on the overlay, never in the doctor's own highlights. The step Rx is on is lit; the
 * others keep a quiet line and an outlined number. Words that are only part of a marked row or block (`plain`) get no
 * line: lit, the tint; quiet, nothing but the number. The line is an underline, 2 px on the web (an edge under the run
 * would be painted over by the tint of the line below it, wherever a mark wraps). Android cannot colour an underline
 * apart from its text, and a line in the text's colour reads as the doctor's own emphasis, so there the number and the
 * tint carry the mark. On the web the run carries its stored words in `data-rxtext`, so a selection in it is read
 * whole and the numbers are not counted (`domSelection.ts`).
 */
export function RxMarked({ marks, starts, text, children }: { marks: readonly PartMark[]; starts: readonly PartMark[]; text: string; children: ReactNode }) {
  const t = useReaderTheme();
  const words = marks.filter((m) => !m.plain);
  const line: TextStyle | null = words.length > 0 && LINED ? { textDecorationLine: 'underline', textDecorationColor: words.some((m) => m.on) ? t.teal : t.tealLine } : null;
  const stored = WEB ? ({ dataSet: { rxtext: text } } as TextProps) : null;
  return (
    <Text {...stored} style={[line, line && WEB ? WEB_LINE : null, marks.some((m) => m.on) ? { backgroundColor: t.tealTint } : null]}>
      {starts.map((m) => (
        <Fragment key={m.n}>
          <RxNoteNumber mark={m} />{' '}
        </Fragment>
      ))}
      {children}
    </Text>
  );
}
