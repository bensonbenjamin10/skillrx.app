/**
 * Ask Rx opened from Search (D-76), for the Search screen to place: `useSearchRx(words)` once per screen; the short
 * answer's slot in the results (`SearchRxCard`); the layer itself (`SearchAskRx`), in `SearchAskRxSheet` on a phone or
 * an upright tablet and in the second pane beside the results; the web's key hint (`SearchRxKeys`).
 */
export { useSearchRx, type SearchRx } from './useSearchRx';
export { SearchRxCard } from './SearchRxCard';
export { SearchAskRx, SEARCH_RX_ID } from './SearchAskRx';
export { SearchAskRxSheet } from './SearchAskRxSheet';
export { SearchRxKeys } from './SearchRxKeys';
export { SEARCH_RX, canFollowUp, type SearchRowState } from './searchThread';
