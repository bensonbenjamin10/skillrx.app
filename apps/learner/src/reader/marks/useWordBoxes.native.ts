import { useCallback, useRef, useState } from 'react';
import type { TextLayoutEvent } from 'react-native';
import { wordsOfLines, type WordBox } from './inkCrop';
import type { WordBoxes } from './useWordBoxes';

/**
 * The apps: the row's words as the platform laid them out (`onTextLayout`), each line's characters sharing its width.
 * The lines are in the text's own px (a transform does not change them), the page's as she wrote.
 */
export function useWordBoxes(_scale: number, _line: number): WordBoxes {
  const ref = useRef<unknown>(null);
  const [words, setWords] = useState<WordBox[] | null>(null);
  const onTextLayout = useCallback((e: TextLayoutEvent) => setWords(wordsOfLines(e.nativeEvent.lines)), []);
  return { ref, onTextLayout, measure: () => {}, words };
}
