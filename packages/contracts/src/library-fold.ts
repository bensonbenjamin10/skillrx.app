/**
 * How Find reads what a doctor types and what the book prints (Library rule 11): one folding, used for the query and
 * for every name it is matched against, so "guillain barre" finds "Guillain-Barré" and "alzheimers" finds
 * "Alzheimer’s".
 *
 * - lower case;
 * - accents removed (a small table for the letters medical names carry, then Unicode's own decomposition);
 * - apostrophes deleted (’ ' ʼ ‘), so a possessive reads as one word;
 * - every other dash and punctuation mark becomes a space, and spaces are collapsed.
 *
 * Pure and free of Node modules: the learner app runs it on the device, the server runs it in the admin tool, and
 * the topic validator uses it to refuse two aliases that fold to the same words.
 */

/** Letters whose plain form is not what decomposition gives (or is two letters). */
const TABLE: Record<string, string> = {
  ß: 'ss', æ: 'ae', œ: 'oe', ø: 'o', đ: 'd', ð: 'd', þ: 'th', ł: 'l', ı: 'i',
  à: 'a', á: 'a', â: 'a', ã: 'a', ä: 'a', å: 'a', ā: 'a', ă: 'a', ą: 'a',
  ç: 'c', ć: 'c', č: 'c', ď: 'd',
  è: 'e', é: 'e', ê: 'e', ë: 'e', ē: 'e', ě: 'e', ę: 'e',
  ğ: 'g', ì: 'i', í: 'i', î: 'i', ï: 'i', ī: 'i',
  ñ: 'n', ń: 'n', ň: 'n',
  ò: 'o', ó: 'o', ô: 'o', õ: 'o', ö: 'o', ō: 'o', ő: 'o',
  ř: 'r', ś: 's', š: 's', ş: 's', ť: 't', ţ: 't',
  ù: 'u', ú: 'u', û: 'u', ü: 'u', ū: 'u', ů: 'u', ű: 'u',
  ý: 'y', ÿ: 'y', ź: 'z', ž: 'z', ż: 'z',
};

const APOSTROPHES = new Set(["'", '’', 'ʼ', '‘']);
const MARKS = /[̀-ͯ]/g;

/** One character of the original as Find reads it: letters and digits, '' (deleted) or ' ' (a break between words). */
function foldChar(ch: string): string {
  if (APOSTROPHES.has(ch)) return '';
  const lower = ch.toLowerCase();
  let plain = '';
  for (const c of lower) plain += TABLE[c] ?? c;
  // A runtime with no `normalize` still folds every letter in the table above.
  if (typeof plain.normalize === 'function') plain = plain.normalize('NFD').replace(MARKS, '');
  let out = '';
  for (const c of plain) {
    const code = c.codePointAt(0)!;
    const ascii = (code >= 97 && code <= 122) || (code >= 48 && code <= 57);
    // Past Latin (Greek "β", and so on) a letter is kept as it is; the punctuation block is a break like any other.
    const other = code >= 0x370 && !(code >= 0x2000 && code <= 0x206f) && !(code >= 0x3000 && code <= 0x303f);
    out += ascii || other ? c : ' ';
  }
  return out;
}

export interface Folded {
  /** The folded text: words of letters and digits, one space between them, none at the ends. */
  text: string;
  /** For each character of `text`, where in the original it came from (the index of its first code unit). */
  at: number[];
  /** For each character of `text`, where its original character ends (exclusive). */
  end: number[];
}

/** {@link foldForFind} with the way back to the original, so a match can be shown on the words as printed. */
export function foldWithMap(original: string): Folded {
  let text = '';
  const at: number[] = [];
  const end: number[] = [];
  let i = 0;
  for (const ch of original) {
    const next = i + ch.length;
    for (const c of foldChar(ch)) {
      if (c === ' ' && (text === '' || text.endsWith(' '))) continue;
      text += c;
      for (let k = 0; k < c.length; k++) {
        at.push(i);
        end.push(next);
      }
    }
    i = next;
  }
  if (text.endsWith(' ')) {
    text = text.slice(0, -1);
    at.pop();
    end.pop();
  }
  return { text, at, end };
}

/** The text as Find reads it. Two names that fold to the same string are the same name to a doctor typing. */
export const foldForFind = (original: string): string => foldWithMap(original).text;
