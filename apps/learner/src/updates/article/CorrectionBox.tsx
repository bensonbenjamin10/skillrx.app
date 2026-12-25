import type { UpdateArticle } from '@skillrx/contracts';
import { font, radius, readerTheme, type, updateType } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Icon } from '../Icon';
import { momentWords } from '../words';

const t = readerTheme.paper;

/**
 * What an update said wrong once, and since when it says it right (boards CorrectedPhone, CorrectedOpen): the signing
 * doctor's own line, and the words as they were and as they are now, for a doctor who read the old ones.
 */
export function CorrectionBox({ corrections }: { corrections: UpdateArticle['corrections'] }) {
  const [open, setOpen] = useState(false);
  if (!corrections.length) return null;
  const any = corrections.some((c) => c.changes.length);
  return (
    <View style={styles.box}>
      {corrections.map((c) => (
        <View key={c.at} style={styles.one}>
          <View style={styles.head}>
            <Icon name="pen" size={20} tint={t.amberText} />
            <View style={styles.words}>
              <Text accessibilityRole="header" aria-level={2} style={styles.when}>{`Corrected on ${momentWords(c.at)}`}</Text>
              <Text style={styles.note}>{c.note}</Text>
            </View>
          </View>
          {open && c.changes.length ? (
            <View role="list">
              {c.changes.map((x, i) => (
                <View key={i} role="listitem" accessible accessibilityLabel={[x.where, x.was && `It said: ${x.was}`, x.now ? `It says now: ${x.now}` : 'That was taken out'].filter(Boolean).join('. ')} style={styles.change}>
                  <Text style={styles.where}>{x.where}</Text>
                  {x.was ? <Text style={styles.was}>{x.was}</Text> : null}
                  {x.now ? <Text style={styles.now}>{x.now}</Text> : null}
                </View>
              ))}
            </View>
          ) : null}
        </View>
      ))}
      {any ? (
        <Button
          label={open ? 'Hide what changed' : 'See what changed'}
          variant="link"
          expanded={open}
          iconAfter={<Icon name={open ? 'up' : 'down'} size={18} tint={t.tealText} stroke={2} />}
          onPress={() => setOpen(!open)}
          style={styles.toggle}
        />
      ) : null}
    </View>
  );
}

const meta = { fontSize: updateType.meta.size, lineHeight: updateType.meta.line };
const styles = StyleSheet.create({
  box: { backgroundColor: t.amberTint, borderColor: t.amberLine, borderWidth: 1, borderRadius: radius.card, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 6 },
  one: { paddingBottom: 8, gap: 10 },
  head: { flexDirection: 'row', gap: 10 },
  words: { flex: 1, minWidth: 0, gap: 2 },
  when: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: 20, color: t.amberText },
  note: { fontFamily: font.ui, fontSize: type.body.size, lineHeight: 23, color: t.ink },
  change: { paddingVertical: 12, borderTopWidth: 1, borderTopColor: t.amberLine, gap: 3 },
  where: { fontFamily: font.uiSemibold, ...meta, color: t.secondary },
  was: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: 22, color: t.secondary, textDecorationLine: 'line-through' },
  now: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: 23, color: t.ink },
  toggle: { alignSelf: 'flex-start', marginLeft: -8 },
});
