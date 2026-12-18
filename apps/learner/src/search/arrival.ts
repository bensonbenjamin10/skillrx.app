import type { SearchRowState } from '../reader/rx/search';

/** What Search sees as it decides whether Find's tap on "Ask Rx about …" is to be asked now. */
export interface Arrival {
  /** The words Find handed with its tap. */
  asked: string;
  /** The words in the field now. */
  typed: string;
  search: 'idle' | 'looking' | 'offline' | 'failed' | 'ready';
  /** The words of the search that answered, and how many rows it found (when ready). */
  answered: string;
  rows: number;
  /** Rx's row for the answered words. */
  row: SearchRowState;
  rxQuery: string;
}

/**
 * Find's tap stands for one ask, on the words she tapped, once their search has answered with something to sum up
 * (D-76; Search's own row shows only over results). Anything else lets it go, so nothing is ever asked or counted
 * without her tap: other words typed or answered, nothing found, a failed or offline search, a day already spent.
 */
export function arrival(a: Arrival): 'wait' | 'ask' | 'drop' {
  if (a.typed.trim() !== a.asked) return 'drop';
  if (a.search === 'failed' || a.search === 'offline') return 'drop';
  if (a.search !== 'ready') return 'wait';
  if (a.answered !== a.asked || a.rows === 0) return 'drop';
  if (a.rxQuery !== a.asked) return 'wait';
  if (a.row === 'ask') return 'ask';
  return a.row === 'none' ? 'wait' : 'drop';
}
