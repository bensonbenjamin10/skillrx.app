import type { Span } from '@skillrx/contracts';
import { font, type as typeScale } from '@skillrx/tokens';
import { useReaderLayout } from '@skillrx/ui';
import type { PartAnchor } from '../rx/anchor';
import { Rich } from './Rich';
import { useReaderTheme } from '../theme';
import { PageRef } from './PageRef';

/** Teaching prose in the note face: 18/28 on phones, 20/32 on tablet and web, times her text size (`Rich`). */
export function Prose({ spans, pageRef, anchor }: { spans: readonly Span[]; pageRef?: string | null; anchor?: PartAnchor }) {
  const t = useReaderTheme();
  const { layoutClass } = useReaderLayout();
  const size = layoutClass === 'phone' ? typeScale.read : typeScale.readWide;
  return (
    <Rich serif spans={spans} anchor={anchor} style={{ fontFamily: font.note, fontSize: size.size, lineHeight: size.line, color: t.body }}>
      <PageRef label={pageRef ?? null} />
    </Rich>
  );
}
