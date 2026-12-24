import { createContext, useContext } from 'react';

/**
 * Where Plan with Rx stands: a screen of its own (phones), the panel beside Today (a landscape tablet, the web; boards
 * PlanTablet, PlanWeb) or a 640 sheet over the dimmed Today (an upright tablet; board PlanPortrait, P6). Its frame
 * draws that place's head and foot.
 */
export type PlanPlace = 'screen' | 'panel' | 'sheet';
export const PlanInPanel = createContext<PlanPlace>('screen');
export const usePlanPlace = (): PlanPlace => useContext(PlanInPanel);
