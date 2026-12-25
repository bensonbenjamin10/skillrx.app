import type { Provider } from '@nestjs/common';
import { NEWS_FEEDS, ORIGINALS } from '../modules/updates';
import { PublicFeeds } from './news/feeds.adapter';
import { WebOriginals } from './news/originals.adapter';

/** What the updates' engine reads (ADR-0038): public sources and their originals. No keys. */
export const newsFeedsProvider: Provider = { provide: NEWS_FEEDS, useValue: new PublicFeeds() };
export const originalsProvider: Provider = { provide: ORIGINALS, useValue: new WebOriginals() };
