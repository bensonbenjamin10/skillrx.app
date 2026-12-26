import { sitePens } from '@skillrx/tokens';
import type { PenTool } from '../../data/pen-strokes';
import styles from './PenSection.module.css';

type PenName = keyof typeof sitePens;

/** The app's own tool drawings. */
const GLYPHS: Record<PenTool | 'undo', readonly string[]> = {
  pen: ['M4 16L4.6 12.6L13 4.2Q14 3.2 15 4.2L15.8 5Q16.8 6 15.8 7L7.4 15.4Z', 'M11.6 5.6L14.4 8.4'],
  highlighter: ['M6 13.5L10 3.5L14 13.5M7.6 10H12.4', 'M4 17H16'],
  eraser: ['M8 15.5L4.2 11.7Q3.4 10.9 4.2 10.1L10.6 3.7Q11.4 2.9 12.2 3.7L16 7.5Q16.8 8.3 16 9.1L9.6 15.5Z', 'M7.2 7.1L12.6 12.5M5 17.5H15'],
  undo: ['M7.5 4.5L4 8L7.5 11.5M4 8H12Q16.5 8 16.5 12Q16.5 16 12 16H9'],
};
const glyph = (name: keyof typeof GLYPHS) => (
  <svg width="22" height="22" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {GLYPHS[name].map((d) => <path key={d} d={d} />)}
  </svg>
);
const TOOLS = [['pen', 'Pen'], ['highlighter', 'Highlighter'], ['eraser', 'Eraser']] as const;

interface Props {
  tool: PenTool | null;
  color: PenName;
  canUndo: boolean;
  onTool: (tool: PenTool) => void;
  onColor: (color: PenName) => void;
  onUndo: () => void;
}

/** The pad's tools, as the reader's: three to write with, three inks, and undo. */
export function PenTools({ tool, color, canUndo, onTool, onColor, onUndo }: Props) {
  return (
    <div role="group" aria-label="Pen tools" className={styles.tools}>
      {TOOLS.map(([id, label]) => <button key={id} type="button" aria-label={label} aria-pressed={tool === id} onClick={() => onTool(id)}>{glyph(id)}</button>)}
      <span className={styles.rule} />
      {(Object.keys(sitePens) as PenName[]).map((c) => (
        <button key={c} type="button" aria-label={`${c} ink`} aria-pressed={color === c} onClick={() => onColor(c)}><i style={{ background: sitePens[c] }} /></button>
      ))}
      <button type="button" aria-label="Undo" disabled={!canUndo} className={styles.undo} onClick={onUndo}>{glyph('undo')}</button>
    </div>
  );
}
