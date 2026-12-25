import { describe, expect, it } from 'vitest';
import { ChartBlock, CheckBlock } from './update-extras';
import { Film, filmLines, FilmScene, sceneSeconds } from './update-film';

const scene = (o: object = {}) => ({ look: 'ocean', title: 'Give a bolus', line: 'Then look again.', say: 'Give a small bolus, then look again.', layers: [{ id: 'bag', enter: 'pop', shapes: [{ kind: 'text', x: 200, y: 100, say: '250 mL', size: 60 }] }], ...o });
const film = Film.parse({ alt: 'Film: fluid', scenes: [scene(), scene(), scene()] });

describe('a film', () => {
  it('is refused when nothing moves, or two layers share a name', () => {
    const still = [{ id: 'bag', shapes: scene().layers[0]!.shapes }];
    expect(FilmScene.safeParse(scene({ layers: still })).success).toBe(false);
    expect(FilmScene.safeParse(scene({ layers: [scene().layers[0], scene().layers[0]] })).success).toBe(false);
  });
  it('gives the checker every word: said, written, and on the picture', () => {
    expect(filmLines(film).map((l) => l.words)).toEqual(expect.arrayContaining(['Film: fluid', 'Give a bolus. Then look again.', 'Give a small bolus, then look again.', '250 mL']));
  });
  it('runs on the voice when there is one of its length, and at a reading pace when not', () => {
    const voice = { key: 'a'.repeat(64), startsMs: [200, 5200, 9200], totalMs: 13_200 };
    expect(sceneSeconds(film, voice)).toEqual([5.2, 4, 5.6]);
    expect(sceneSeconds(film, { ...voice, startsMs: [0] })).toEqual([4, 4, 4]);
  });
});

describe('a chart and a check', () => {
  const chart = (shown: string, value: number) => ChartBlock.safeParse({ type: 'chart', id: 'c', title: 'Deaths', unit: 'patients', bars: [{ label: 'A', value, shown, tone: 'new' }, { label: 'B', value: 20, shown: '20', tone: 'old' }] }).success;
  it('a bar is drawn from the number written on it', () => {
    expect([chart('1,234 patients', 1234), chart('8.2 months', 8.2), chart('None', 0)]).toEqual([true, true, true]);
    expect([chart('14', 41), chart('None', 3)]).toEqual([false, false]);
  });
  it('a check has one right answer among different options', () => {
    const c = { type: 'check', id: 'q', question: 'What comes next?', options: ['This', 'That'], right: 1, why: 'Because it says so.' };
    expect([CheckBlock.safeParse(c).success, CheckBlock.safeParse({ ...c, right: 2 }).success, CheckBlock.safeParse({ ...c, options: ['This', 'This'] }).success]).toEqual([true, false, false]);
  });
});
