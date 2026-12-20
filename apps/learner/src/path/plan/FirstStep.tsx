import type { WeeksFirst, WeeksOptions } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { findFirst, sameFirst } from './flow';

interface Props {
  options: Pick<WeeksOptions, 'parts' | 'topics'>;
  picked: WeeksFirst | null;
  onPick: (f: WeeksFirst | null) => void;
}

/**
 * Question 3 (board PlanAsk3Phone): "Anything you want first?" A field to find a topic or a subject, then the subjects
 * still ahead as chips with their unread count, "None" first. What she types finds parts and topics; a pick is one
 * chip, so she always sees what is chosen.
 */
export function FirstStep({ options, picked, onPick }: Props) {
  const [query, setQuery] = useState('');
  const found = findFirst(options, query);
  const topic = picked?.kind === 'topic' ? options.topics.find((t) => t.slug === picked.slug) : null;
  const chip = (label: string, value: WeeksFirst | null, key: string) => (
    <Button key={key} variant="chip" wrap accessibilityRole="radio" label={label} selected={sameFirst(picked, value)} onPress={() => onPick(value)} />
  );
  return (
    <View style={styles.root}>
      <Text style={styles.lede}>A posting coming up, or a part you’re worried about. Rx moves it earlier; nothing is skipped.</Text>
      <TextInput value={query} onChangeText={setQuery} placeholder="Find a topic or a subject" placeholderTextColor={color.muted} accessibilityLabel="Find a topic or a subject" style={styles.field} autoCorrect={false} />
      {query.trim() ? (
        <View style={styles.found}>
          {found.parts.length + found.topics.length === 0 ? <Text style={styles.none}>Nothing unread matches that.</Text> : null}
          {found.parts.map((p) => (
            <Button key={`p-${p.title}`} variant="link" label={`${p.title} · ${p.unread}`} onPress={() => { onPick({ kind: 'part', title: p.title }); setQuery(''); }} />
          ))}
          {found.topics.map((t) => (
            <Button key={`t-${t.slug}`} variant="link" label={t.title} onPress={() => { onPick({ kind: 'topic', slug: t.slug }); setQuery(''); }} />
          ))}
        </View>
      ) : (
        <>
          <Text style={styles.head}>Subjects still ahead</Text>
          <View style={styles.chips} accessibilityRole="radiogroup">
            {chip('None', null, 'none')}
            {topic ? chip(topic.title, { kind: 'topic', slug: topic.slug }, `t-${topic.slug}`) : null}
            {options.parts.map((p) => chip(`${p.title} · ${p.unread}`, { kind: 'part', title: p.title }, `p-${p.title}`))}
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: space.md },
  lede: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  field: { minHeight: 48, paddingHorizontal: space.lg, borderRadius: radius.md, borderWidth: 1, borderColor: color.control, backgroundColor: color.surface, fontFamily: font.ui, fontSize: type.body.size, color: color.ink },
  head: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.textSecondary },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  found: { alignItems: 'flex-start', marginLeft: -space.sm },
  none: { marginLeft: space.sm, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.muted },
});
