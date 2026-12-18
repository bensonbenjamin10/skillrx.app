import { useCallback, useContext, useEffect, useRef, type RefObject } from 'react';
import { Platform, type TextLayoutEvent } from 'react-native';
import { boxOf, type ViewNode } from '../useReaderActions';
import { lineOf } from './lane';
import { startsOf, type Piece } from './noteMarks';
import { RxSelectContext } from './select';
import { ABOVE, lineMiddle, RxLaneContext, type LineBox } from './useLane';

const WEB = Platform.OS === 'web';

/** What a text takes so that the marks in it can be placed: spread onto the `Text` that holds the whole part. */
export interface MarkLines {
  ref: RefObject<ViewNode | null>;
  onTextLayout: (e: TextLayoutEvent) => void;
}

/**
 * Where the words of Rx's marks begin, in the apps. A run inside a text is not a view there and cannot be measured,
 * and neither can a view put inside a run. So the text that holds the part reports its lines when it is laid out
 * (`onTextLayout`), each mark's first line is found by counting characters (`startsOf`, `lineOf`), and the line's place
 * in the text is added to the text's own place on screen. The marks say this to their block (the number beside the
 * note) and to the reader (so Rx can bring the mark into view), as `RxMarkStart` does on the web. `pieces`: the part's
 * runs as cut for its marks, starting at the text's first character; null: nothing is marked. Null on the web, and
 * where no mark begins here.
 */
export function useMarkLines(pieces: readonly Piece[] | null): MarkLines | null {
  const place = useContext(RxSelectContext)?.place;
  const lane = useContext(RxLaneContext);
  const ref = useRef<ViewNode | null>(null);
  const lines = useRef<ReadonlyArray<{ text: string; y: number; height: number }>>([]);
  const starts = WEB || !pieces ? [] : startsOf(pieces);
  // By what they say: the pieces are cut anew on every render.
  const name = starts.map((s) => `${s.n}\t${s.key}\t${s.at}\t${s.words}`).join('\n');
  useEffect(() => {
    if (starts.length === 0) return;
    const boxAt = (at: number) => (): Promise<LineBox | null> =>
      boxOf(ref).then((text) => {
        const line = lineOf(lines.current, at);
        return text && line ? { top: text.top + line.y, height: line.height } : null;
      });
    for (const s of starts) {
      const box = boxAt(s.at);
      lane?.set(s.n, { n: s.n, words: s.words, box });
      place?.(s.key, () => box().then((b) => (b ? { top: lineMiddle(b) - ABOVE, height: null, lead: 0 } : null)));
    }
    return () => {
      for (const s of starts) {
        lane?.set(s.n, null);
        place?.(s.key, null);
      }
    };
  }, [name, lane, place]);
  const onTextLayout = useCallback(
    (e: TextLayoutEvent) => {
      lines.current = e.nativeEvent.lines;
      lane?.again();
    },
    [lane],
  );
  return starts.length > 0 ? { ref, onTextLayout } : null;
}
