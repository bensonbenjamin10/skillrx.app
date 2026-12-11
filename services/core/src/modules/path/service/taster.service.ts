import { Injectable } from '@nestjs/common';
import { TASTER_TOPIC_SLUG } from '../domain/taster';

/** Which topic is the free, unmetered taster. Other contexts (the meter, R1-08) ask here through modules/path/index.ts. */
@Injectable()
export class TasterService {
  slug(): string {
    return TASTER_TOPIC_SLUG;
  }

  isTaster(topicSlug: string): boolean {
    return topicSlug === TASTER_TOPIC_SLUG;
  }
}
