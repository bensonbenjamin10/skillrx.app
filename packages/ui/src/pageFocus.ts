import { createContext, useContext } from 'react';

/**
 * Moves the keyboard's focus to the page a screen is showing (the web): the navigation calls it when its page comes to
 * the front, so Space, Page Down and the arrows scroll the page straight away. The screen primitive provides it; outside
 * one it does nothing.
 */
export const PageFocus = createContext<() => void>(() => {});

export const usePageFocus = (): (() => void) => useContext(PageFocus);
