import { routes, type Session } from '@skillrx/contracts';
import { ApiCallError, call, type ClientOptions } from './index';

/** Where the app keeps the session: secure storage on a device, browser storage on the web. */
export interface SessionStore {
  load(): Promise<Session | null>;
  save(session: Session): Promise<void>;
  clear(): Promise<void>;
}

/** Refresh this long before the access token expires, so a request never leaves with a dying token. */
const EARLY_MS = 60_000;

/**
 * Keeps a doctor signed in. Hands out a fresh access token, refreshing at most once at a time (single flight), so two
 * screens loading together never race each other for the same refresh token.
 *
 * - CONFLICT: another tab or process rotated first. Reload the stored session and use it, never sign out.
 * - UNAUTHENTICATED: the session really ended. Clear it and tell the app (`onSignedOut`).
 * - Network or timeout: keep the session; the call fails and the app retries later.
 */
export class SessionManager {
  private session: Session | null = null;
  private loaded = false;
  private inflight: Promise<Session | null> | null = null;

  constructor(
    private readonly opts: Omit<ClientOptions, 'getToken'>,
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
    await this.store.save(session); // store first, so memory never holds a token the store doesn't know
    this.session = session;
    this.loaded = true;
  }

  async signOut(): Promise<void> {
    const s = await this.loadOnce();
    await this.forget();
    if (s) await call(this.opts, routes.identity.signOut, { refreshToken: s.refreshToken }).catch(() => undefined);
  }

  /** Single flight: every caller during a refresh waits on the same one. */
  refresh(): Promise<Session | null> {
    this.inflight ??= this.doRefresh().finally(() => { this.inflight = null; });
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
      if (e.code === 'UNAUTHENTICATED') {
        await this.forget();
        this.onSignedOut();
        return null;
      }
      throw e;
    }
  }

  private async loadOnce(): Promise<Session | null> {
    if (!this.loaded) {
      this.session = await this.store.load();
      this.loaded = true;
    }
    return this.session;
  }

  private async forget(): Promise<void> {
    this.session = null;
    this.loaded = true;
    await this.store.clear();
  }
}
