import { Text } from 'react-native';
import { useGrown } from '../textSize';
import { useReaderTheme } from '../theme';
import { PAGE_REF_FACE, pageRefText } from './runText';

/**
 * "H21 p.134", set small after a label or a block's last line (boards "Warm-up", "Taster"). Small text, so it uses the
 * muted token, which meets 4.5:1 on every surface a page ref sits on in all three themes (tokens test).
 */
export function PageRef({ label }: { label: string | null }) {
  const t = useReaderTheme();
  const grow = useGrown();
  if (!label) return null;
  return <Text style={grow({ ...PAGE_REF_FACE, color: t.muted })}>{pageRefText(label)}</Text>;
}
