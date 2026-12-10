import { Inject, Injectable } from '@nestjs/common';
import { indiaToday, type PathProfile, type PathProfileResponse, type UpdatePathProfileBody } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { CatalogueService } from '../../curriculum';
import { previewFor } from '../domain/preview';
import { applyUpdate, current, stepOf, type CatalogueView, type ProfileState } from '../domain/profile';
import { PROFILES, type Profiles } from '../repository/profiles';

/** The doctor's goal: where they stand, what they aim for, by when, and how long a day. Spine steps 4–7. */
@Injectable()
export class ProfileService {
  private readonly view: CatalogueView;

  constructor(
    @Inject(PROFILES) private readonly profiles: Profiles,
    @Inject(CatalogueService) private readonly catalogue: CatalogueService,
  ) {
    const c = this.catalogue;
    this.view = {
      segment: (id) => c.segment(id),
      specialtyExists: (id) => c.specialty(id) !== null,
      examName: (id) => c.exam(id)?.name ?? null,
      usualDate: (examId, today, year) => c.usualDate(examId, today, year),
      defaultSpecialtyId: c.defaultSpecialtyId(),
    };
  }

  async get(doctorId: string, now = new Date()): Promise<PathProfileResponse> {
    // Read as it stands today: a calendar date that has passed moves to the next sitting, an unknown answer is unset.
    // Not written back; the next save writes it under the row lock.
    const s = await this.profiles.find(doctorId);
    return { profile: s ? this.toWire(current(s, this.view, indiaToday(now)), now) : null };
  }

  async update(doctorId: string, body: UpdatePathProfileBody, now = new Date()): Promise<PathProfileResponse> {
    const today = indiaToday(now);
    const r = await this.profiles.update(
      doctorId,
      (current) => {
        const u = applyUpdate(current, body, this.view, today, now);
        return u.ok ? u : { ok: false as const, refusal: u.message };
      },
      now,
    );
    if (!r.ok) throw new AppError('VALIDATION_FAILED', r.refusal);
    return { profile: this.toWire(r.state, now) };
  }

  private toWire(s: ProfileState, now: Date): PathProfile {
    return {
      segment: s.segment,
      residencyYear: s.residencyYear,
      specialtyId: s.specialtyId,
      examId: s.examId,
      targetDate: s.targetDate,
      targetDateSetBy: s.targetDateSetBy,
      dailyMinutes: s.dailyMinutes,
      textbook: s.segment ? this.catalogue.textbook(s.specialtyId) : null,
      step: stepOf(s),
      completedAt: s.completedAt?.toISOString() ?? null,
      preview: s.targetDate && s.dailyMinutes ? previewFor(indiaToday(now), s.targetDate, s.dailyMinutes) : null,
    };
  }
}
