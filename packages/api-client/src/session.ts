import { routes, type Session, type SignOutBody } from '@skillrx/contracts';
import { ApiCallError, call, type ClientOptions } from './index';

/** Where the app keeps the session: secure storage on a device; memory on the web (the cookie is the persistence). */
export interface SessionStore {
  load(): Promise<Session | null>;
  save(session: Session): Promise<void>;
  clear(): Promise<void>;
}

export interface SessionOptions extends Omit<ClientOptions, 'getToken'> {
  /**
   * Web: the refresh token lives in an httpOnly cookie the server sets (send `credentials: 'include'` and the web
   * header in the options too). The store is then memory only, and a reload restores the session by a cookie refresh.
   * When the browser refuses the cookie (third-party cookies blocked), the session falls back to memory: it works
   * until the page is reloaded, then the doctor signs in again.
   */
  webCookie?: boolean;
}

/** Refresh this long before the access token expires, so a request never leaves with a dying token. */
const EARLY_MS = 60_000;

/**
 * Keeps a doctor signed in. Hands out a fresh access token, refreshing at most once at a time (single flight), so two
 * screens loading together never race each other for the same refresh token.
 *
 * - CONFLICT: another tab or process rotated first. Reload the stored session (or, on the web, the cookie) and use it,
 *   never sign out.
 * - UNAUTHENTICATED: the session really ended. Clear it and tell the app (`onSignedOut`).
 * - Network or timeout: keep the session; the call fails and the app retries later.
 */
export class SessionManager {
  private session: Session | null = null;
  private loaded = false;
  private inflight: Promise<Session | null> | null = null;
  private loading: Promise<Session | null> | null = null;

  constructor(
    private readonly opts: SessionOptions,
    private readonly store: SessionStore,
    private readonly onSignedOut: () => void = () => undefined,
    private readonly now: () => number = Date.now,
  ) {}

  /** For createClient's getToken: a usable access token, or null when signed out. */
  readonly getToken = async (): Promise<string | null> => (await this.current())?.accessToken ?? null;

  /** The current session, refreshed if its access token is about to expire. */
  async current(): Promise<Session | null> {
    const s = await this.loadOnce();
    if (!s) return null;
    if (Date.parse(s.accessExpiresAt) - this.now() > EARLY_MS) return s;
    return this.refresh();
  }

  /** The stored session as it is, without refreshing: is a doctor signed in on this device at all? */
  async stored(): Promise<Session | null> {
    return this.loadOnce();
  }

  async signedIn(session: Session): Promise<void> {
    let s = session;
    if (this.opts.webCookie && s.refreshToken) {
      // Spend verify's token by the cookie at once: success means the browser kept the cookie and the token leaves
      // memory; any failure keeps the token in memory (the fallback: signed in until a reload).
      s = await call(this.opts, routes.identity.refresh, {}).catch(() => s);
    }
    await this.store.save(s); // store first, so memory never holds a token the store doesn't know
    this.session = s;
    this.loaded = true;
  }

  /**
   * Signs out. `pushToken`: this install's push token, so the server stops sending it the doctor's reminders. Returns
   * the sign-out the server never got (offline, or a server error) when it carried a push token, so the app can keep
   * it and send it again on a later start (`retrySignOut`): otherwise the install would still get reminders. Null when
   * the server answered or there is nothing worth sending again.
   */
  async signOut(pushToken?: string | null): Promise<SignOutBody | null> {
    const s = await this.loadOnce().catch(() => this.session);
    await this.forget();
    const device = pushToken ? { pushToken } : {};
    const body: SignOutBody = s?.refreshToken ? { refreshToken: s.refreshToken, ...device } : device;
    // On the web, sign out by the cookie even with nothing in memory, so the server clears it.
    if (!s?.refreshToken && !s && !this.opts.webCookie && !pushToken) return null;
    const delivered = await this.sendSignOut(body);
    return delivered || !pushToken ? null : body;
  }

  /** Sends a sign-out the server never got. True once the server answered (any answer: it has nothing more to do). */
  retrySignOut(body: SignOutBody): Promise<boolean> {
    return this.sendSignOut(body);
  }

  private async sendSignOut(body: SignOutBody): Promise<boolean> {
    try {
      await call(this.opts, routes.identity.signOut, body);
      return true;
    } catch (e) {
      return e instanceof ApiCallError && e.status > 0 && e.status < 500;
    }
  }

  /** Single flight: every caller during a refresh waits on the same one. */
  refresh(): Promise<Session | null> {
    this.inflight ??= (this.opts.webCookie ? this.doWebRefresh() : this.doRefresh()).finally(() => { this.inflight = null; });
    return this.inflight;
  }

  private async doRefresh(): Promise<Session | null> {
    const mine = await this.loadOnce();
    if (!mine) return null;
    // Another tab or process may have rotated already. Spending our older token would look like theft to the
    // server and revoke the whole family, so always start from what is stored. A failed read throws here and the
    // session is kept, like a network failure; only a store that is really empty means another tab signed out.
    const stored = await this.store.load();
    if (!stored) {
      await this.forget();
      this.onSignedOut();
      return null;
    }
    const s = stored;
    if (stored.refreshToken !== mine.refreshToken) {
      this.session = stored;
      if (Date.parse(stored.accessExpiresAt) - this.now() > EARLY_MS) return stored;
    }
    try {
      const next = await call(this.opts, routes.identity.refresh, { refreshToken: s.refreshToken });
      await this.signedIn(next);
      return next;
    } catch (e) {
      if (!(e instanceof ApiCallError)) throw e;
      if (e.code === 'CONFLICT') {
        // Someone else rotated. Their result is in the store; use it if it is newer than ours.
        const stored = await this.store.load();
        if (stored && stored.refreshToken !== s.refreshToken) {
          this.session = stored;
          return stored;
        }
        throw e;
      }
      if (e.code === 'UNAUTHENTICATED') return this.ended();
      throw e;
    }
  }

  /**
   * Web: refresh by the cookie first, always. Tabs share the cookie, so it holds the family's newest token; a token in
   * memory (kept only when the cookie probe after verify failed) may be one another tab has since spent through the
   * cookie, and spending it would look like theft and revoke the family. The memory token is used only when the
   * cookie refresh is UNAUTHENTICATED (the browser refused or dropped the cookie). On CONFLICT (another tab rotated a
   * moment ago) the cookie already holds the newer token: try once more.
   */
  private async doWebRefresh(): Promise<Session | null> {
    const mine = await this.loadOnce();
    if (!mine) return null;
    try {
      let next: Session;
      try {
        next = await this.cookieRefresh();
      } catch (e) {
        if (!(e instanceof ApiCallError && e.code === 'UNAUTHENTICATED' && mine.refreshToken)) throw e;
        next = await call(this.opts, routes.identity.refresh, { refreshToken: mine.refreshToken });
      }
      await this.store.save(next);
      this.session = next;
      return next;
    } catch (e) {
      if (e instanceof ApiCallError && e.code === 'UNAUTHENTICATED') return this.ended();
      throw e;
    }
  }

  /** A refresh by the shared cookie, tried once more on CONFLICT (another tab rotated it a moment ago). */
  private async cookieRefresh(): Promise<Session> {
    try {
      return await call(this.opts, routes.identity.refresh, {});
    } catch (e) {
      if (e instanceof ApiCallError && e.code === 'CONFLICT') return call(this.opts, routes.identity.refresh, {});
      throw e;
    }
  }

  /** Single flight too: on the web the first load may be a cookie refresh, and two would race each other. */
  private async loadOnce(): Promise<Session | null> {
    if (this.loaded) return this.session;
    this.loading ??= (async () => {
      const s = (await this.store.load()) ?? (this.opts.webCookie ? await this.restoreFromCookie() : null);
      if (!this.loaded) {
        this.session = s;
        this.loaded = true;
      }
      return this.session;
    })().finally(() => { this.loading = null; });
    return this.loading;
  }

  /**
   * Web, after a reload: the cookie (if the browser kept one) gives a fresh session, retried once on CONFLICT like a
   * refresh (two tabs reloading together). A network failure throws.
   */
  private async restoreFromCookie(): Promise<Session | null> {
    try {
      const s = await this.cookieRefresh();
      await this.store.save(s);
      return s;
    } catch (e) {
      if (e instanceof ApiCallError && e.code === 'UNAUTHENTICATED') return null;
      throw e;
    }
  }

  private async ended(): Promise<null> {
    await this.forget();
    this.onSignedOut();
    return null;
  }

  private async forget(): Promise<void> {
    this.session = null;
    this.loaded = true;
    await this.store.clear();
  }
}
