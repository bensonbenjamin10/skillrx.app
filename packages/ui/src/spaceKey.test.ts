import { afterEach, describe, expect, it, vi } from 'vitest';

const os = vi.hoisted(() => ({ OS: 'web' }));
vi.mock('react-native', () => ({ Platform: os }));

import { spaceKey } from './spaceKey';

type KeyEvent = { key: string; repeat?: boolean; target?: unknown; currentTarget?: unknown; preventDefault: () => void };
type Keys = { onKeyDown?: (e: KeyEvent) => void };
const ROW = { id: 'row' };
/** A key on the control itself, or on `target` when a child inside it had the focus. */
const press = (props: object, key: string, repeat = false, target: unknown = ROW) => {
  const preventDefault = vi.fn();
  (props as Keys).onKeyDown?.({ key, repeat, target, currentTarget: ROW, preventDefault });
  return preventDefault;
};

describe('spaceKey', () => {
  afterEach(() => {
    os.OS = 'web';
  });

  it('presses on Space and keeps the page from scrolling', () => {
    const onPress = vi.fn();
    const stopped = press(spaceKey(onPress), ' ');
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(stopped).toHaveBeenCalledTimes(1);
  });

  it('acts once for a held key, and still keeps the page from scrolling', () => {
    const onPress = vi.fn();
    const stopped = press(spaceKey(onPress), ' ', true);
    expect(onPress).not.toHaveBeenCalled();
    expect(stopped).toHaveBeenCalledTimes(1);
  });

  it('leaves every other key alone (Enter is the press handler’s own)', () => {
    const onPress = vi.fn();
    for (const key of ['Enter', 'Tab', 'a', 'Spacebar']) expect(press(spaceKey(onPress), key)).not.toHaveBeenCalled();
    expect(onPress).not.toHaveBeenCalled();
  });

  it('leaves Space on a child inside the control to that child', () => {
    const onPress = vi.fn();
    const stopped = press(spaceKey(onPress), ' ', false, { id: 'a link in the option' });
    expect(onPress).not.toHaveBeenCalled();
    expect(stopped).not.toHaveBeenCalled();
  });

  it('does nothing for a control that is off, so Space scrolls as usual', () => {
    expect(spaceKey(null)).toEqual({});
    expect(spaceKey(undefined)).toEqual({});
  });

  it('does nothing on the apps', () => {
    os.OS = 'ios';
    expect(spaceKey(() => undefined)).toEqual({});
  });
});
