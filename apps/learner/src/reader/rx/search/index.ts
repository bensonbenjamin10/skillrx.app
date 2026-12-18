/**
 * Ask Rx opened from Search (D-76), for the Search screen to place:
 * - `const rx = useSearchRx(words)` once, with the words of the results on screen (a new search is a new thread and
 *   closes the layer; leaving Search stops an ask still being read).
 * - `SearchRxCard` in the short answer's slot above the results (it draws nothing for words too short to search).
 * - "Ask Rx a follow-up" (Search's last row) only when `canFollowUp(rx.thread)`; it calls `rx.open()`, and is lit
 *   while `rx.layer === 'open'` beside the results.
 * - `SearchAskRx` in `SearchAskRxSheet` on a phone or an upright tablet, or as Search's second pane in place of the
 *   preview. Every other way the layer closes (a result tapped beside it, Esc outside the field) calls `rx.close()`,
 *   which stops a follow-up still being read. A chip steps a sheet aside and it comes back when she returns.
 * - `SearchRxKeys` at the right of the chips row while the pane shows Rx (the web only).
 */
export { useSearchRx, type SearchLayer, type SearchRx } from './useSearchRx';
export { SearchRxCard } from './SearchRxCard';
export { SearchAskRx, SEARCH_RX_ID } from './SearchAskRx';
export { SearchAskRxSheet } from './SearchAskRxSheet';
export { SearchRxKeys } from './SearchRxKeys';
export { SEARCH_RX, canFollowUp, type SearchRowState } from './searchThread';
