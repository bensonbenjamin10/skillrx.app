import type { ClaimCheck } from '@skillrx/contracts';
import { color, font, type, updateType } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon } from '../Icon';
import { OutLink } from '../OutLink';

/**
 * One claim of an update and what it rests on (board Approve): a tick where its words are in the original, an amber
 * sign where they were not found. One the check was unsure of shows the original's words, and the doctor ticks it, or
 * puts it right (board FixRow).
 */
export function ClaimRow({ claim: c, read, mine, onRead, onFix }: { claim: ClaimCheck; read: boolean; mine: boolean; onRead: () => void; /** Null: its words cannot be changed here. */ onFix: (() => void) | null }) {
  const look = c.state === 'look';
  const good = c.state === 'supported' || (look && read);
  return (
    <View role="listitem" style={styles.row}>
      <Icon name={good ? 'tick' : 'warn'} size={22} tint={good ? color.teal : color.amber} stroke={2.2} />
      <View style={styles.words}>
        <Text style={styles.text}>{c.text}</Text>
        <Text style={[styles.small, !good && styles.warn]}>{c.state !== 'supported' ? c.why : mine ? `${c.sourceName}. Checked again with your words` : c.sourceName}</Text>
        {look && c.quote ? <Text style={styles.small}>{`${c.sourceName}: “${c.quote}”`}</Text> : null}
        {look ? (
          <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: read }} aria-checked={read} accessibilityLabel={`I read this in the original: ${c.text}`} onPress={onRead} style={styles.tick}>
            <View style={[styles.box, read && styles.boxOn]}>{read ? <Icon name="tick" size={16} tint={color.onAccent} stroke={3} /> : null}</View>
            <Text style={styles.tickText}>I read this in the original</Text>
          </Pressable>
        ) : null}
        {onFix ? <Button label="Fix the words" variant="secondary" size="md" icon={<Icon name="pen" size={18} tint={color.tealText} />} accessibilityLabel={`Fix the words: ${c.text}`} onPress={onFix} style={styles.fix} /> : null}
      </View>
      {c.url ? (
        <Text style={styles.open}>
          <OutLink url={c.url} label="Open" name={`Open the original: ${c.sourceName}`} />
        </Text>
      ) : null}
    </View>
  );
}

const line = { fontSize: updateType.meta.size, lineHeight: updateType.meta.line };
const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12, paddingVertical: 9, borderTopWidth: 1, borderTopColor: color.line },
  words: { flex: 1, minWidth: 0 },
  text: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: 22, color: color.ink },
  small: { fontFamily: font.ui, ...line, color: color.muted },
  warn: { color: color.amberText },
  open: { ...line },
  tick: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 10 },
  box: { width: 24, height: 24, borderRadius: 6, borderWidth: 1.5, borderColor: color.switchEdge, alignItems: 'center', justifyContent: 'center' },
  boxOn: { backgroundColor: color.teal, borderColor: color.teal },
  fix: { alignSelf: 'flex-start', marginTop: 4 },
  tickText: { fontFamily: font.uiMedium, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
});
