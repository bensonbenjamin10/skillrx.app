import type { SegmentId } from '@skillrx/contracts';
import { color } from '@skillrx/tokens';
import Svg, { Path } from 'react-native-svg';

/** A bag, an open book, a stethoscope and a doctor's case. Decorative: the words beside it name the stage. */
const DRAWN: Record<SegmentId, string> = {
  mbbs: 'M6 9a6 6 0 0 1 12 0v11H6zM9.5 4V2.5h5V4M9 13h6v4H9zM6 13H4v5h2M18 13h2v5h-2',
  pg: 'M12 6C9.5 4.2 6.5 4 3 4.5v14c3.5-.5 6.5-.3 9 1.5 2.5-1.8 5.5-2 9-1.5v-14C17.5 4 14.5 4.2 12 6zM12 6v14',
  resident: 'M7 4v6a5 5 0 0 0 10 0V4M12 15v2a4 4 0 0 0 8 0v-3M20 11.5a1.6 1.6 0 1 0 .01 0',
  practice: 'M4 8h16v11H4zM9 8V5h6v3M12 11v5M9.5 13.5h5',
};

export function StageIcon({ stage, size = 30 }: { stage: SegmentId; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <Path d={DRAWN[stage]} stroke={color.tealText} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
