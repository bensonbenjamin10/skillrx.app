import type { Block } from '@skillrx/contracts';
import { partText } from '../marks/markRows';
import { blockNoun } from '../model';
import type { Picked } from '../rx/anchor';
import type { LinePlace } from './plan';

/**
 * Ask on the player (E4): Ask Rx opens on the sentence just read, sent as its `RxAnchor` (a range only on a verbatim
 * sentence) with no new endpoint. The words shown back to the doctor are that sentence, or its part's own text, or the
 * block's name where it has no text of its own (a table row's headers, a picture).
 */
export function pickedLine(line: LinePlace, block: Block | undefined): Picked {
  const anchor = { block: line.block, ...(line.part ? { part: line.part } : {}), ...(line.cell === undefined ? {} : { cell: line.cell }), ...(line.range ? { range: line.range } : {}) };
  const text = block ? partText(block, anchor) : null;
  const quote = text ? (line.range ? text.slice(line.range[0], line.range[1]) : text) : blockNoun(block);
  return { anchor, quote: quote.trim() };
}
