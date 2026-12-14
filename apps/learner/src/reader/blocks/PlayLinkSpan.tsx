import { font, type } from '@skillrx/tokens';
import { Platform, Text } from 'react-native';
import { useReaderTheme } from '../theme';
import { useVideoLinks } from './media/video/VideoLinks';
import { sameLink } from './media/video/videoPart';
import type { PlayLink } from './media/video/videoTime';

/**
 * A play link in the text (boards "Reader with media: video"): the words the note wrote, as a teal chip with a play mark;
 * a tap plays that part of the video block it names, brought into view. Outside a note (a recall card) it is plain text.
 * The chip is one unbroken run. On the web the tap area reaches 44 points tall around it without moving the lines, as
 * the board draws it; native text cannot pad an inline run, so spaces stand in for the chip's padding there. While a
 * part plays its range (R1-159, boards ClipPlayingPhone, ClipWeb) it reads "Playing 0:12–0:40", filled teal.
 */
export function PlayLinkSpan({ text, link, style }: { text: string; link: PlayLink; style: object[] }) {
  const t = useReaderTheme();
  const links = useVideoLinks();
  if (!links) return <Text style={style}>{text}</Text>;
  const web = Platform.OS === 'web';
  const on = links.active && sameLink(links.active.link, link) ? links.active.label : null;
  const look = on ? { color: t.onAccent, backgroundColor: t.teal } : { color: t.tealText, backgroundColor: t.tealTint };
  return (
    <Text accessibilityRole="link" accessibilityLabel={on ?? text} accessibilityHint="Plays this part of the video" onPress={() => links.play(link)} suppressHighlighting style={[...style, web ? reach : null]} {...(web ? STORED(text) : null)}>
      <Text style={[{ fontFamily: font.uiSemibold, fontSize: type.label.size, ...look }, web ? chip : null]}>
        {on ? (web ? '❚❚ ' : ' ❚❚ ') : web ? '► ' : ' ► '}
        {(on ?? text).replace(/ /g, ' ')}
        {web ? '' : ' '}
      </Text>
    </Text>
  );
}

/** The chip draws other characters than the note stores: a selection for Ask Rx reads the stored text here (`domSelection.ts`). */
const STORED = (text: string) => ({ dataSet: { rxtext: text } }) as object;
// Web only (inline padding does not move the lines): the chip's own padding, and a clear 44-point tap area around it.
const chip = { borderRadius: 8, paddingHorizontal: 9, paddingVertical: 3, whiteSpace: 'nowrap' } as object;
const reach = { paddingTop: 10, paddingBottom: 10, cursor: 'pointer' } as object;
