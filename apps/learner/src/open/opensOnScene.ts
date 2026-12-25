import { Platform } from 'react-native';

/** Where the address already says the opening or sign-in comes next (kept with the same rule in public/index.html). */
export const OPENING_PATH = /^\/($|start(\/|$)|sign-in(\/|$)|first-win(\/|$))/;

/** Whether the first thing drawn is the opening's splash. The apps always start there; a browser may open any page. */
export const opensOnScene = (): boolean => Platform.OS !== 'web' || OPENING_PATH.test(window.location.pathname);
