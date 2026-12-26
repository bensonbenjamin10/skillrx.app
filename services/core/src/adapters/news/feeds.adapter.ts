import type { FoundItem, NewsFeeds } from '../../modules/updates';
import { log } from '../../platform/log';
import { type ReadPublic, readPublic } from './fetch-text';
import { pubmed } from './pubmed';
import { fda, fdaCancer, icmr, type Source, who } from './sources';

/** The sources an update may come from (ADR-0038 §3), asked together. NICE and CDSCO do not answer machines and are left out. */
export class PublicFeeds implements NewsFeeds {
  constructor(
    private readonly get: ReadPublic = readPublic,
    private readonly sources: readonly Source[] = [who, icmr, fdaCancer, fda, pubmed],
  ) {}

  latest(specialtyId: string, since: Date): Promise<{ items: FoundItem[]; silent: string[] }> {
    return this.ask(since, (s, from) => s.latest(specialtyId, from, this.get));
  }

  best(specialtyId: string, since: Date): Promise<{ items: FoundItem[]; silent: string[] }> {
    return this.ask(since, (s, from) => (s.best ? s.best(specialtyId, from, this.get) : s.latest(specialtyId, from, this.get)));
  }

  private async ask(since: Date, one: (s: Source, from: string) => Promise<FoundItem[]>): Promise<{ items: FoundItem[]; silent: string[] }> {
    const from = since.toISOString().slice(0, 10);
    const silent: string[] = [];
    const lists = await Promise.all(
      this.sources.map((s) =>
        one(s, from).catch((e: unknown) => {
          silent.push(s.name);
          log.warn('UPDATE_SOURCE_SILENT', `${s.name} did not answer`, { why: e instanceof Error ? e.message.slice(0, 120) : 'unknown' });
          return [] as FoundItem[];
        }),
      ),
    );
    const seen = new Set<string>();
    const items = lists.flat().filter((i) => !seen.has(i.url) && !!seen.add(i.url));
    return { items: items.sort((a, b) => b.publishedOn.localeCompare(a.publishedOn)), silent };
  }
}
