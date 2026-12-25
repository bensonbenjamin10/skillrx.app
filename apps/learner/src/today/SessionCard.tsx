import type { Today } from '@skillrx/contracts';
import { color, font, type } from '@skillrx/tokens';
import { Button, ButtonRow } from '@skillrx/ui';
import { StyleSheet, Text } from 'react-native';
import { HeadphonesIcon } from '../reader/listen/HeadphonesIcon';
import { InkCard } from './InkCard';
import type { ListeningLine } from './listening';
import { RxLine } from './RxLine';
import { sessionWords } from './session';
import { InkLink } from './InkLink';

type Session = NonNullable<Today['session']>;

/** An outlined button on the ink card: a quiet line around white words (#66768E, 3.7:1 on ink; D-53). */
export const ON_INK = { accent: color.inkOutline, surface: 'transparent', text: color.onAccent } as const;

interface Props {
  session: Session;
  /** Her place in the note, from the open page; null: not begun, or not known. */
  left: NonNullable<Today['page']>['left'];
  /** The kicker: "Today’s note", with " · a short day" or " · a long day" on a day the doctor set (D-53). */
  kicker: { text: string; spoken: string };
  /** Today's recall whatever the session holds: said as done once today's cards are all rated. */
  recall: Today['recall'];
  firstDay: boolean;
  large: boolean;
  /** Two buttons side by side: an upright tablet, where the card is wide. */
  wide: boolean;
  onStart: () => void;
  /** Start recall: the session loads, then the recall screen opens (R1-07). */
  onStartRecall: () => void;
  startingRecall: boolean;
  /** No free reading is left (`noteShut`): recall is what the day can still do. */
  shut: boolean;
  /**
   * Today's listening note is this session's note (`foldedListening`, design ruling 15 Dec): the main button plays from
   * her place, with the section under it and a quiet "Read instead" that opens the same place with no voice.
   */
  listening?: { line: ListeningLine; onListen: () => void; onRead: () => void } | null;
}

/**
 * Today's session on the ink card (spine step 10, ADR-0045): the note's time and checks, Rx's reason, and two doors:
 * the note, and the cards due. The note leads. With no free reading left today the cards do, and the note's door is
 * not shown: it would only open on the limit.
 */
export function SessionCard({ session, left, kicker, recall, firstDay, large, wide, onStart, onStartRecall, startingRecall, shut: limit, listening }: Props) {
  const w = sessionWords({ session, left, recall, firstDay, listening: !!listening });
  const due = session.recall;
  const shut = !!due && limit;
  const cards = due ? (
    <Button
      key="recall"
      variant={shut ? 'onDark' : 'secondary'}
      colors={shut ? undefined : ON_INK}
      busy={startingRecall}
      label={startingRecall ? 'Starting…' : w.recall!}
      onPress={onStartRecall}
    />
  ) : null;
  const read = shut ? null : (
    <Button
      key="read"
      variant="onDark"
      label={w.start}
      disabled={startingRecall}
      onPress={listening ? listening.onListen : onStart}
      icon={listening ? <HeadphonesIcon color={color.onAccent} /> : undefined}
      accessibilityLabel={listening?.line.label}
      accessibilityHint={listening ? 'Opens the note and plays from there' : 'Opens today’s note'}
    />
  );
  return (
    <InkCard large={large} kicker={firstDay ? { text: 'Your first note' } : left ? { text: 'You stopped here' } : kicker} title={w.title} line={w.line} note={w.note} progress={w.progress}>
      <RxLine text={session.reason} large={large} />
      {wide && read && cards && !listening ? <ButtonRow>{[read, cards]}</ButtonRow> : (
        <>
          {read}
          {listening && !shut ? (
            <>
              <Text numberOfLines={2} style={styles.listenLine}>{listening.line.section}</Text>
              <InkLink label="Read instead" hint="Opens the note at the same place, without the voice." onPress={listening.onRead} disabled={false} />
            </>
          ) : null}
          {cards}
        </>
      )}
    </InkCard>
  );
}

const styles = StyleSheet.create({
  listenLine: { marginTop: -4, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.asideText, textAlign: 'center' },
});
