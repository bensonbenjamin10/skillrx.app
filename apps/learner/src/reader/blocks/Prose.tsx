import type { Span } from '@skillrx/contracts';
import { font, type as typeScale } from '@skillrx/tokens';
import { useReaderLayout } from '@skillrx/ui';
import type { PartAnchor } from '../rx/anchor';
import { Rich } from './Rich';
import { useReaderTheme } from '../theme';
import { PageRef } from './PageRef';

/** Teaching prose in the note face: 17/27 on phones, 18/29 on tablet and web. */
export function Prose({ spans, pageRef, anchor }: { spans: readonly Span[]; pageRef?: string | null; anchor?: PartAnchor }) {
  const t = useReaderTheme();
  const { layoutClass } = useReaderLayout();
  const size = layoutClass === 'phone' ? typeScale.note : typeScale.noteLarge;
  return (
    <Rich serif spans={spans} anchor={anchor} style={{ fontFamily: font.note, fontSize: size.size, lineHeight: size.line, color: t.body }}>
      <PageRef label={pageRef ?? null} />
    </Rich>
  );
}
