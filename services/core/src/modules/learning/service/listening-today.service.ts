import { Inject, Injectable } from '@nestjs/common';
import type { TodayListening } from '@skillrx/contracts';
import { log } from '../../../platform/log';
import { ListenOutlineService } from '../../content';
import { resumeOf, todayListenOrder } from '../domain/listen-place';
import { LISTEN_PLACES, type ListenPlaces } from '../repository/listen-places';
import { PROGRESS, type Progress } from '../repository/progress';

/**
 * Today's "Resume listening from <section>" (R1-25 P7; server plan §6, v2 L7), for path's Today through this service:
 * today's topic's listen place first, else the latest unfinished one of the last week in any live note. Read only.
 *
 * Access is the note's: a note withdrawn or not live has no outline and is passed over, as is one whose script is not
 * built yet (the seconds after a republish). The meter is not asked: a free doctor out of time today is still told
 * where she stopped (Listen then stops where reading does, and tomorrow it plays on).
 */
@Injectable()
export class ListeningTodayService {
  constructor(
    @Inject(LISTEN_PLACES) private readonly places: ListenPlaces,
    @Inject(PROGRESS) private readonly progress: Progress,
    @Inject(ListenOutlineService) private readonly outlines: ListenOutlineService,
  ) {}

  /**
   * `todaySlug`: the topic Today offers (its session's, or `next`), null when none. `finished`: the doctor's finishes,
   * when the caller has already read them (path has, for the planner), so they are not read twice. At most a few
   * scripts are read (`TODAY_LISTEN_TRIES`), in order, and only for notes with a place; the doctor's depth once.
   */
  async forToday(doctorId: string, todaySlug: string | null, now = new Date(), finished?: ReadonlyArray<{ topicSlug: string; completedAt: Date }>): Promise<TodayListening | null> {
    const places = await this.places.all(doctorId);
    if (!places.length) return null;
    const order = todayListenOrder(places, todaySlug, finished ?? (await this.progress.completions(doctorId)), now);
    const bySlug = new Map(places.map((p) => [p.topicSlug, p.place] as const));
    const outline = this.outlines.reader(doctorId);
    for (const slug of order) {
      // One note's script that cannot be read or resumed (a stored script of the wrong shape, a failed read) is passed
      // over for the next: the line only offers to resume, and must never take Today down (PR 199 review M2).
      try {
        const o = await outline(slug);
        const resume = o ? resumeOf(o, bySlug.get(slug)!) : null;
        if (resume) return { slug, title: o!.title, ...resume, today: slug === todaySlug };
      } catch (e) {
        log.warn('LEARNING_TODAY_LISTEN_FAILED', 'a note’s listen place could not be resumed for Today; passed over', { slug, error: e instanceof Error ? e.name : 'unknown' });
      }
    }
    return null;
  }
}
