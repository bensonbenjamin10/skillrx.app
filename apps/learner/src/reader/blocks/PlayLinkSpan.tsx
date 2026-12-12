import { font, type } from '@skillrx/tokens';
import { Platform, Text } from 'react-native';
import { useReaderTheme } from '../theme';
import { useVideoLinks } from './media/video/VideoLinks';
import type { PlayLink } from './media/video/videoTime';

/**
 * A play link in the text (boards "Reader with media: video"): the words the note wrote, as a teal chip with a play mark;
 * a tap plays that part of the video block it names, brought into view. Outside a note (a recall card) it is plain text.
 */
export function PlayLinkSpan({ text, link, style }: { text: string; link: PlayLink; style: object[] }) {
  const t = useReaderTheme();
  const links = useVideoLinks();
  if (!links) return <Text style={style}>{text}</Text>;
  return (
    <Text
      accessibilityRole="link"
      accessibilityHint="Plays this part of the video"
      onPress={() => links.play(link)}
      suppressHighlighting
      style={[...style, { fontFamily: font.uiSemibold, fontSize: type.label.size, color: t.tealText, backgroundColor: t.tealTint }, Platform.OS === 'web' ? web : null]}
    >
      {/* Native text cannot pad an inline run: spaces stand in for the chip's padding there. */}
      {Platform.OS === 'web' ? '\u25BA\u2009' : '\u2002\u25BA\u2009'}
      {/* One chip, never split across lines (the boards' inline chip). */}
      {text.replace(/ /g, '\u00A0')}
      {Platform.OS === 'web' ? '' : '\u2002'}
    </Text>
  );
}

const web = { borderRadius: 8, paddingHorizontal: 9, paddingVertical: 3, cursor: 'pointer', whiteSpace: 'nowrap' } as object;
