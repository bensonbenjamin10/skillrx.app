import { describe, expect, it } from 'vitest';
import { ACTIONS, ACTION_NAMES, ActionEvent, ActionOrigin, CheckRun, ImageShowLabel, MediaPlayRange, ReaderHighlight, ReaderOpen } from './actions';

describe('the action registry (ADR-0009)', () => {
  it('names each action once, with a version and a class', () => {
    expect(ACTION_NAMES).toEqual(['reader.open', 'reader.highlight', 'image.showLabel', 'media.playRange', 'check.run']);
    expect(ACTIONS['reader.open']).toMatchObject({ version: 1, class: 'view' });
    expect(ACTIONS['reader.highlight']).toMatchObject({ version: 1, class: 'mark' });
    expect(ACTIONS['image.showLabel']).toMatchObject({ version: 1, class: 'view' });
    expect(ACTIONS['media.playRange']).toMatchObject({ version: 1, class: 'view' });
    expect(ACTIONS['check.run']).toMatchObject({ version: 1, class: 'prompt' });
  });

  it('a check names a question and where it sits, never an answer', () => {
    expect(CheckRun.safeParse({ questionId: 'q-fuo-stills', anchor: { block: 'b-fuo-q2' } }).success).toBe(true);
    expect(CheckRun.safeParse({ questionId: 'q-fuo-stills', anchor: { block: 'b-fuo-q2', range: [0, 4] } }).success).toBe(false);
    expect(CheckRun.safeParse({ questionId: 'q-fuo-stills', anchor: { block: 'b-fuo-q2' }, chosen: 'B' }).success).toBe(false);
    expect(CheckRun.safeParse({ anchor: { block: 'b-fuo-q2' } }).success).toBe(false);
  });

  it('opens a place by anchor, never by words', () => {
    expect(ReaderOpen.safeParse({ anchor: { block: 'b-duke', part: 'r2', cell: 1 }, topic: 'infective-endocarditis' }).success).toBe(true);
    expect(ReaderOpen.safeParse({ anchor: { block: 'b-duke', range: [0, 4] } }).success).toBe(true);
    expect(ReaderOpen.safeParse({ anchor: { block: 'b-duke', range: [4, 4] } }).success).toBe(false);
    expect(ReaderOpen.safeParse({ anchor: { block: 'b-duke' }, text: 'Duke' }).success).toBe(false);
  });

  it('marks a range that runs forward', () => {
    expect(ReaderHighlight.safeParse({ anchor: { block: 'b1', range: [4, 20] }, n: 1, label: 'The rash comes with each spike' }).success).toBe(true);
    expect(ReaderHighlight.safeParse({ anchor: { block: 'b1', range: [20, 4] } }).success).toBe(false);
    expect(ReaderHighlight.safeParse({ anchor: { block: 'b1' }, n: 0 }).success).toBe(false);
  });

  it('lights a label of a picture: the picture and the label, never words or a cell', () => {
    expect(ImageShowLabel.safeParse({ anchor: { block: 'b-cap-rul-image', part: 'l-horizontal-fissure' } }).success).toBe(true);
    expect(ImageShowLabel.safeParse({ anchor: { block: 'b-cap-rul-image' } }).success).toBe(false);
    expect(ImageShowLabel.safeParse({ anchor: { block: 'b-cap-rul-image', part: 'l1', range: [0, 4] } }).success).toBe(false);
  });

  it('plays a range of a video that runs forward, in whole seconds', () => {
    expect(MediaPlayRange.safeParse({ anchor: { block: 'b-ie-echo', part: 'c2' }, from: 42, to: 90 }).success).toBe(true);
    expect(MediaPlayRange.safeParse({ anchor: { block: 'b-ie-echo' }, from: 0, to: 30 }).success).toBe(true);
    expect(MediaPlayRange.safeParse({ anchor: { block: 'b-ie-echo' }, from: 90, to: 42 }).success).toBe(false);
    expect(MediaPlayRange.safeParse({ anchor: { block: 'b-ie-echo', cell: 1 }, from: 0, to: 30 }).success).toBe(false);
    expect(MediaPlayRange.safeParse({ anchor: { block: 'b-ie-echo' }, from: 0.5, to: 30 }).success).toBe(false);
  });

  it('knows who asked: the doctor, or Rx in a turn', () => {
    expect(ActionOrigin.safeParse({ by: 'doctor' }).success).toBe(true);
    expect(ActionOrigin.safeParse({ by: 'rx', turn: '7b0d7d4e-52a5-4d53-9f0c-0d1f0a3f6c11', auto: true }).success).toBe(true);
    expect(ActionOrigin.safeParse({ by: 'rx' }).success).toBe(false);
  });

  it('records a dispatch with its result and, refused, its code', () => {
    const event = { id: '7b0d7d4e-52a5-4d53-9f0c-0d1f0a3f6c11', action: 'reader.open', version: 1, anchor: { block: 'b1' }, origin: { by: 'doctor' }, at: '2026-12-13T12:00:00.000Z', result: 'refused', code: 'ACTION_REFUSED_ANCHOR' };
    expect(ActionEvent.safeParse(event).success).toBe(true);
    expect(ActionEvent.safeParse({ ...event, code: 'NOPE' }).success).toBe(false);
  });
});
