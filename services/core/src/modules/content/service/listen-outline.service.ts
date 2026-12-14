import { Inject, Injectable } from '@nestjs/common';
import { DOCTOR_STUDY, type DoctorStudy } from '../../../platform/study';
import { depthIn } from '../domain/grounding-places';
import { listenOutline, type ListenOutline as ScriptOutline } from '../domain/listen-outline';
import { LISTEN_STORE, type ListenStore } from '../repository/listen';

/** The outline, with the live note's title (Today's "Resume listening" names the note, R1-25 P7). */
export type ListenOutline = ScriptOutline & { title: string };

/**
 * The outline of a live note's Listen script at a doctor's depth (R1-25 P5), for learning's listen places and spoken
 * answers (through modules/content/index.ts; learning never reads content's tables). The same script and depth rule
 * as the doctor's manifest (ListenService.manifest).
 */
@Injectable()
export class ListenOutlineService {
  constructor(
    @Inject(LISTEN_STORE) private readonly store: ListenStore,
    @Inject(DOCTOR_STUDY) private readonly study: DoctorStudy,
  ) {}

  /** Null when the note is not live, or its script is not built yet (the seconds after a publish, or a failed build). */
  async outline(doctorId: string, slug: string): Promise<ListenOutline | null> {
    const live = await this.store.liveScript(slug);
    if (!live?.script) return null;
    const { segment } = await this.study.studyOf(doctorId);
    return { ...listenOutline(live.version, live.script, depthIn(live.script.served.map((s) => ({ segment: s })), segment)), title: live.title };
  }
}
