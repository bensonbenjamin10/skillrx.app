import { font, type } from '@skillrx/tokens';
import { Text } from 'react-native';
import { useReaderTheme } from '../theme';

/**
 * "H21 p.134", set small after a label or a block's last line (boards "Warm-up", "Taster"). Small text, so it uses the
 * muted token, which meets 4.5:1 on every surface a page ref sits on in all three themes (tokens test).
 */
export function PageRef({ label }: { label: string | null }) {
  const t = useReaderTheme();
  if (!label) return null;
  return <Text style={{ fontFamily: font.ui, fontSize: type.small.size, color: t.muted, letterSpacing: 0 }}>{`  ${label}`}</Text>;
}
