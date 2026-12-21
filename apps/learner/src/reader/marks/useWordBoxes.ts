import { useCallback, useRef, useState } from 'react';
import type { TextLayoutEvent } from 'react-native';
import type { WordBox } from './inkCrop';

/** The page's lines as laid out: how many, and how far apart (the page's px). */
export interface PageLines {
  count: number;
  pitch: number;
}

/** What the row's words need from the page's layout: where each word stands, and its lines, once laid out. */
export interface WordBoxes {
  ref: React.RefObject<unknown>;
  onTextLayout: ((e: TextLayoutEvent) => void) | undefined;
  /** Called with the words' height once they are laid out (their `onLayout`). */
  measure: (height: number) => void;
  words: WordBox[] | null;
  lines: PageLines | null;
}

/**
 * The web (react-native-web has no `onTextLayout`): each word's box read from the browser's own layout of the row's
 * words, with a Range per word. The words are drawn scaled by `scale`; their boxes are given back in the page's px as
 * she wrote (`line` px a line), as the ink is. The lines are the words' untransformed height over `line`.
 */
export function useWordBoxes(scale: number, line: number): WordBoxes {
  const ref = useRef<unknown>(null);
  const [words, setWords] = useState<WordBox[] | null>(null);
  const [lines, setLines] = useState<PageLines | null>(null);
  const measure = useCallback(
    (height: number) => {
      setLines({ count: Math.max(1, Math.round(height / line)), pitch: line });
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
    },
    [scale, line],
  );
  return { ref, onTextLayout: undefined, measure, words, lines };
}
