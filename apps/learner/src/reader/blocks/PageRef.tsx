import { font } from '@skillrx/tokens';
import { Text } from 'react-native';
import { useReaderTheme } from '../theme';

/** "H21 p.134", set small and faint after a label or a block's last line (boards "Warm-up", "Taster"). */
export function PageRef({ label }: { label: string | null }) {
  const t = useReaderTheme();
  if (!label) return null;
  return <Text style={{ fontFamily: font.ui, fontSize: 11, color: t.faint, letterSpacing: 0 }}>{`  ${label}`}</Text>;
}
