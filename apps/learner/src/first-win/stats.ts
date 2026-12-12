import type { TopicSummary } from '@skillrx/contracts';

/**
 * The note's sections from the server's summary. A server from before the section count sends only `blocksRead`
 * (it held the block count then); a later one sends both, with the same number. Never NaN or undefined on the tile.
 */
export function sectionsRead(summary: Partial<Pick<TopicSummary, 'sections' | 'blocksRead'>>): number {
  return summary.sections ?? summary.blocksRead ?? 0;
}
