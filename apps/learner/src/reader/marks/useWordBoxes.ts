import { useCallback, useRef, useState } from 'react';
import type { TextLayoutEvent } from 'react-native';
import type { WordBox } from './inkCrop';

/** What the row's words need from the page's layout: where each word stands once laid out. */
export interface WordBoxes {
  ref: React.RefObject<unknown>;
  onTextLayout: ((e: TextLayoutEvent) => void) | undefined;
  /** Called once the words are laid out (their `onLayout`). */
  measure: () => void;
  words: WordBox[] | null;
}

/**
 * The web (react-native-web has no `onTextLayout`): each word's box read from the browser's own layout of the row's
 * words, with a Range per word. The words are drawn scaled by `scale`; their boxes are given back in the page's px as
 * she wrote (`line` px a line), as the ink is.
 */
export function useWordBoxes(scale: number, line: number): WordBoxes {
  const ref = useRef<unknown>(null);
  const [words, setWords] = useState<WordBox[] | null>(null);
  const measure = useCallback(() => {
    const node = ref.current as HTMLElement | null;
    if (!node || typeof node.getBoundingClientRect !== 'function' || typeof document === 'undefined' || scale <= 0) return;
    const at = node.getBoundingClientRect();
    const out: WordBox[] = [];
    const walk = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const text = n.textContent ?? '';
      for (const m of text.matchAll(/\S+/g)) {
        range.setStart(n, m.index);
        range.setEnd(n, m.index + m[0].length);
        const r = range.getClientRects()[0];
        if (!r) continue;
        const mid = (r.top + r.bottom) / 2 - at.top;
        out.push({ text: m[0], line: Math.max(0, Math.floor(mid / (line * scale))), x0: (r.left - at.left) / scale, x1: (r.right - at.left) / scale });
      }
    }
    setWords(out);
  }, [scale, line]);
  return { ref, onTextLayout: undefined, measure, words };
}
