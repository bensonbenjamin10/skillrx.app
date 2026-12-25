import { expect, it } from 'vitest';
import { stackHolding } from './stackHolding';

it('finds the app’s own stack around the opening’s, never the opening’s', () => {
  const app = { key: 'app', index: 1, routes: [{ name: 'connect-ai' }, { name: '(open)', state: { key: 'open', index: 1, routes: [{ name: 'sign-in/index' }, { name: 'sign-in/code' }] } }] };
  expect(stackHolding({ key: 'root', index: 0, routes: [{ name: '__root', state: app }] }, '(open)')).toBe(app);
  expect(stackHolding({ key: 'root', index: 0, routes: [{ name: '__root', state: { key: 'app', index: 0, routes: [{ name: 'today' }] } }] }, '(open)')).toBeNull();
  expect(stackHolding(undefined, '(open)')).toBeNull();
});
