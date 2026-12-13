import { Fragment, useContext } from 'react';
import { blockMarks } from './noteMarks';
import { RxNoteNumber } from './RxNoteNumber';
import { RxSelectContext } from './select';

/**
 * Rx marked a whole block that has a caption line (a table): its number sits at the start of that line, inside the
 * caption's `Text`. Nothing while the block is not marked whole.
 */
export function RxCaptionMarks({ block }: { block: { id: string; type: string } }) {
  const c = useContext(RxSelectContext);
  const marks = c && c.marks.length > 0 ? blockMarks(block, c.marks, c.lit) : [];
  return (
    <>
      {marks.map((m) => (
        <Fragment key={m.n}>
          <RxNoteNumber mark={m} />{' '}
        </Fragment>
      ))}
    </>
  );
}
