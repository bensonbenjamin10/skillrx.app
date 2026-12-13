import type { RxAnswer } from '@skillrx/contracts';
import { useContext } from 'react';
import { font, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../theme';
import { partInWords } from './conversation';
import { RxClipCard } from './RxClipCard';
import { RxClipRow } from './RxClipRow';
import { RxCompare } from './RxCompare';
import { RxNoteContext } from './RxNote';
import { RxNumber } from './RxNumber';
import type { MediaStep } from './showMe';

/** How an answer's picture label or video part is shown here: the step the note can show, and where the video plays. */
export interface AnswerMedia {
  /** The label or video part of this answer that the note, as shown, can show; null: it is said in words. */
  step: MediaStep | null;
  /** On a phone the video is a card in the answer; beside the note it is one row, and the note's own player plays. */
  card: boolean;
  /** The doctor started the part in the note from this answer (what the player is doing now, the row asks the note). */
  cued: boolean;
  onPlay: () => void;
}

/**
 * Rx's answer (boards Rx2AnswerPhone, Rx2VideoPhone, Rx2VideoWeb, Rx2PictureTablet): one bold lead line, then its
 * typed parts. `numbers`: the marks' numbers are drawn (not when the note changed under the answer: they point at
 * lines that moved). A number whose mark is drawn in the note (`onNumber` returns a tap for it) can be tapped: Rx
 * shows that mark. A part of the note's video comes first, under the lead, as a card or a row; a label of its picture
 * is lit in the note itself ("Show me") and draws nothing here. Either is said in words when the note cannot show it.
 */
export function RxAnswerBody({ answer, numbers, onNumber, media }: { answer: RxAnswer; numbers: boolean; onNumber?: (n: number) => (() => void) | undefined; media?: AnswerMedia }) {
  const t = useReaderTheme();
  const note = useContext(RxNoteContext);
  const body = [styles.text, { color: t.secondary }];
  const parts = [...answer.parts.filter((p) => p.type === 'clip'), ...answer.parts.filter((p) => p.type !== 'clip')];
  return (
    <View style={styles.wrap}>
      <Text style={[styles.lead, { color: t.ink }]}>{answer.lead}</Text>
      {parts.map((p, i) => {
        if (p.type === 'compare') return <RxCompare key={i} part={p} numbers={numbers} onNumber={onNumber} />;
        if (p.type === 'point')
          return (
            <Text key={i} style={body}>
              {numbers && p.mark ? <RxNumber n={p.mark} onPress={onNumber?.(p.mark)} /> : null}
              {numbers && p.mark ? ' ' : null}
              {p.text}
            </Text>
          );
        if (p.type === 'clip' && media?.step?.kind === 'clip') {
          const video = note?.blocks.find((b) => b.id === p.block);
          if (!media.card) return <RxClipRow key={i} part={p} cued={media.cued} onPlay={media.onPlay} />;
          if (note && video?.type === 'video') return <RxClipCard key={i} part={p} video={video} topic={note.slug} />;
        }
        if (p.type === 'label' && media?.step?.kind === 'label') return null;
        return <Text key={i} style={body}>{p.type === 'text' ? p.text : partInWords(p)}</Text>;
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10 },
  lead: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: 24 },
  text: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: 23 },
});
