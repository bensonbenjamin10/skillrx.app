import type { UpdateSource } from '@skillrx/contracts';
import { font, readerTheme, updateType } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { OutLink } from '../OutLink';

const t = readerTheme.paper;

/** What the update rests on, with the way to read it, and whose words and drawings these are. */
export function SourceLine({ source }: { source: UpdateSource }) {
  const year = source.publishedOn.slice(0, 4);
  const named = source.title.includes(year) ? source.title : `${source.title}, ${year}`;
  return (
    <View>
      <Text style={[styles.text, styles.head]}>Source</Text>
      <Text style={styles.text}>
        {named.replace(/\.$/, '')}. <OutLink url={source.url} label={`Read it at ${source.name}`} />. Words and drawings are SkillRx’s own.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  text: { fontFamily: font.ui, fontSize: updateType.meta.size, lineHeight: 21, color: t.muted },
  head: { fontFamily: font.uiSemibold, color: t.secondary },
});
