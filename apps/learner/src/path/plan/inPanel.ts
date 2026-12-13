import { createContext, useContext } from 'react';

/**
 * Whether Plan with Rx stands in the panel beside the Path (boards PlanTablet, PlanWeb) rather than on a screen of its
 * own: its frame draws a panel's head and foot, and its preview names the moves on the rail instead of listing them.
 */
export const PlanInPanel = createContext(false);
export const usePlanInPanel = (): boolean => useContext(PlanInPanel);
