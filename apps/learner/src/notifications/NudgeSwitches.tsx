import { color, font, space, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { ChannelRow } from '../first-win/ChannelRow';

interface Props {
  comeback: boolean;
  wins: boolean;
  onComeback: () => void;
  onWins: () => void;
  /** The web: these come to the phone app only, so the section says so. */
  web: boolean;
}

/** "Other nudges" (board NotifPhone): the comeback and wins switches. Push only, never WhatsApp. */
export function NudgeSwitches({ comeback, wins, onComeback, onWins, web }: Props) {
  return (
    <>
      <Text accessibilityRole="header" style={styles.h2}>Other nudges</Text>
      <Text style={styles.sub}>App notifications only. They never come on WhatsApp.</Text>
      <View style={styles.stack}>
        <ChannelRow label="When I’ve been away" hint="A nudge on day 3 and day 7, then Rx waits for you." checked={comeback} onToggle={onComeback} />
        <ChannelRow label="Wins" hint="A part of the book finished, a 7-day or 30-day streak." checked={wins} onToggle={onWins} />
      </View>
      {web ? <Text style={styles.note}>These reach you on your phone if you have the app.</Text> : null}
    </>
  );
}

const styles = StyleSheet.create({
  h2: { marginTop: 26, fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink },
  sub: { marginTop: space.xs, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  stack: { marginTop: 14, gap: space.sm },
  note: { marginTop: 14, fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, color: color.muted },
});
