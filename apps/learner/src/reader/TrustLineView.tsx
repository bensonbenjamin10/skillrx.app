import type { TopicRead } from '@skillrx/contracts';
import { font, touchTarget, type } from '@skillrx/tokens';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from './theme';
import { sourcesOf, trustParts } from './trust';

const WEB = Platform.OS === 'web';

/**
 * The trust line under a note's title (board ReaderPhoneOpen): the book and chapter, who reviewed the note and when, and
 * how many sources it has, which opens the list of them under it. All of it comes from the signed-off version. Where the
 * contents stand beside the note, they carry it instead.
 */
export function TrustLineView({ trust }: { trust: TopicRead['trust'] }) {
  const t = useReaderTheme();
  const [open, setOpen] = useState(false);
  const p = trustParts(trust);
  const sources = sourcesOf(trust);
  const text = [styles.text, { color: t.muted }];
  const count = `${sources.length} ${sources.length === 1 ? 'source' : 'sources'}`;
  return (
    <View accessibilityLabel="About this note">
      {/* The whole line opens the list: two words at its end are too small for a finger. */}
      <Pressable accessibilityRole="button" {...(WEB ? { 'aria-expanded': open } : { accessibilityState: { expanded: open } })} onPress={() => setOpen((o) => !o)} style={({ pressed }) => [styles.line, pressed && styles.pressed]}>
        <Text style={text}>
          {`${sources[0]}. ${p.reviewer}, ${p.reviewed}. `}
          <Text style={[styles.link, { color: t.tealText }]}>{count}</Text>
        </Text>
      </Pressable>
      {open ? (
        <View style={styles.list}>
          {sources.map((s) => (
            <Text key={s} style={text}>{s}</Text>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  text: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
  line: { minHeight: touchTarget, justifyContent: 'center' },
  link: { fontFamily: font.uiSemibold },
  pressed: { opacity: 0.7 },
  list: { gap: 2, paddingTop: 4 },
});
