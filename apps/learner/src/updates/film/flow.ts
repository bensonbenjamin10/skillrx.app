import { FILM_ART_H, FILM_H, FILM_LEAD_SECONDS, FILM_W, type FilmLayer, type FilmScene, flowSeconds } from '@skillrx/contracts';

/** The room across the picture, in the sentence's own size, less a little: a letter's width here is a near guess. */
const ACROSS = 18.3;
const widthOf = (s: string): number => [...s].reduce((n, c) => n + (/[ijlI.,:;'’|!()]/.test(c) ? 0.3 : /[ftr\s-]/.test(c) ? 0.42 : /[mwMW%@≤≥+]/.test(c) ? 0.92 : /[A-Z]/.test(c) ? 0.76 : 0.61), 0);

/** A scene's sentence in lines that fit, none left with a lone short word where that can be helped. */
export function flowLines(say: string): string[] {
  const words = say.trim().split(/\s+/);
  const fill = (most: number) =>
    words.reduce<string[]>((lines, w) => {
      const last = lines.at(-1);
      if (last !== undefined && widthOf(`${last} ${w}`) <= most) lines[lines.length - 1] = `${last} ${w}`;
      else lines.push(w);
      return lines;
    }, []);
  const least = fill(ACROSS);
  // The narrowest width that takes no more lines: they come out about as long as each other.
  for (let most = Math.max(...words.map(widthOf)); most < ACROSS; most += 0.5) {
    const even = fill(most);
    if (even.length === least.length) return even;
  }
  return least;
}

/** A line in runs, its figures apart, so that they stand out. */
export const figuresIn = (line: string): Array<{ text: string; figure: boolean }> =>
  line.split(/((?:[<>≤≥]\s?)?\d[\d.,]*(?:\s?(?:%|mg\/kg|mL\/kg|mg|mL|mmHg|Gy))?)/).flatMap((text, i) => (text ? [{ text, figure: i % 2 === 1 }] : []));

const words = (o: Partial<FilmLayer>): FilmLayer => ({ id: 'words', shapes: [{ kind: 'rect', x: 0, y: FILM_ART_H, w: FILM_W, h: FILM_H - FILM_ART_H }], ...o });

/**
 * How a scene's words come: its title and line, then the picture draws back a little and the sentence takes the line's
 * place, a line of it at a time, the title rising by `rise` to make room. `calm`: nothing travels, the words only fade.
 */
export function wordWays(scene: Pick<FilmScene, 'say'>, calm: boolean, rise = 0): { art: FilmLayer; title: FilmLayer; line: FilmLayer; flow: FilmLayer[] } {
  const lines = flowLines(scene.say);
  const each = flowSeconds(scene) / lines.length;
  return {
    art: words({ then: { after: FILM_LEAD_SECONDS - 0.5, secs: 0.9, grow: ART_BACK } }),
    title: words({ enter: calm ? 'fade' : 'up', after: 0.1, ...(calm ? {} : { then: { after: FILM_LEAD_SECONDS - 0.5, secs: 0.6, dy: -rise } }) }),
    line: words({ enter: calm ? 'fade' : 'up', after: 0.35, then: { after: FILM_LEAD_SECONDS - 0.3, secs: 0.3, show: 0 } }),
    flow: lines.map((_, i) => words({ enter: calm ? 'fade' : 'left', after: Math.min(8, FILM_LEAD_SECONDS + i * each) })),
  };
}
/** The picture's size beside the sentence, held at its top. */
export const ART_BACK = 0.88;
