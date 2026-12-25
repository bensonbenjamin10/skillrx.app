export interface NavState {
  key?: string;
  index?: number;
  routes: ReadonlyArray<{ name: string; state?: NavState }>;
}

/** The navigator whose own routes hold `name`, looked for along the focused branch. */
export function stackHolding(state: NavState | undefined, name: string): NavState | null {
  for (let s = state; s; s = s.routes[s.index ?? s.routes.length - 1]?.state) if (s.routes.some((r) => r.name === name)) return s;
  return null;
}
