import { font, type } from '@skillrx/tokens';
import { StyleSheet } from 'react-native';

/**
 * The viewer is the picture's own dark room in every reading theme (board "Picture zoom"): black, white ink, dark
 * glass behind its controls. These are the picture's colours, not the page's, so they are not reader-theme tokens.
 */
export const room = {
  black: '#000000',
  ink: '#FFFFFF',
  soft: '#EAECF0',
  hint: '#D0D5DD',
  credit: '#98A2B3',
  glass: 'rgba(15,27,45,0.86)',
  button: 'rgba(255,255,255,0.12)',
  switchOn: '#3FA595',
  switchOff: '#5F677A',
  pinRing: '#0B7A6B',
  pinInk: '#0F1B2D',
} as const;

export const roomText = StyleSheet.create({
  title: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: room.ink },
  control: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: room.ink },
  hint: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: room.hint },
  caption: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: room.soft },
  credit: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: room.credit },
});
