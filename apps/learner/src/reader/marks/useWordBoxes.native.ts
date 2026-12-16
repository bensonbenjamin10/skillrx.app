import { useCallback, useRef, useState } from 'react';
import type { TextLayoutEvent } from 'react-native';
import { wordsOfLines, type WordBox } from './inkCrop';
import type { PageLines, WordBoxes } from './useWordBoxes';

/**
 * The apps: the row's words as the platform laid them out (`onTextLayout`), each line's characters sharing its width.
 * The lines are in the text's own px (a transform does not change them), the page's as she wrote; their pitch is
 * measured, not assumed, so a font scale the platform applies non-linearly (Android 14+) still finds her lines.
 */
export function useWordBoxes(_scale: number, _line: number): WordBoxes {
  const ref = useRef<unknown>(null);
  const [words, setWords] = useState<WordBox[] | null>(null);
  const [lines, setLines] = useState<PageLines | null>(null);
  const onTextLayout = useCallback((e: TextLayoutEvent) => {
    const all = e.nativeEvent.lines;
    setWords(wordsOfLines(all));
    if (all.length) setLines({ count: all.length, pitch: all.reduce((n, l) => n + l.height, 0) / all.length });
  }, []);
  return { ref, onTextLayout, measure: noop, words, lines };
}

const noop = () => {};
