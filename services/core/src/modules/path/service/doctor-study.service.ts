import { Inject, Injectable } from '@nestjs/common';
import type { SegmentId } from '@skillrx/contracts';
import { CatalogueService } from '../../curriculum';
import { PROFILES, type Profiles } from '../repository/profiles';

/**
 * The textbook specialty and depth a doctor studies at, for search's scope (platform/study.ts). The same specialty the
 * planner lays the path on (curriculum's learningSpecialtyId), so search never reaches outside the doctor's book.
 */
@Injectable()
export class DoctorStudyService {
  constructor(
    @Inject(PROFILES) private readonly profiles: Profiles,
    @Inject(CatalogueService) private readonly catalogue: CatalogueService,
  ) {}

  async studyOf(doctorId: string): Promise<{ specialtyId: string; segment: SegmentId | null; residencyYear: number | null }> {
    const p = await this.profiles.find(doctorId);
    return { specialtyId: this.catalogue.learningSpecialtyId(p?.specialtyId ?? null), segment: p?.segment ?? null, residencyYear: p?.segment === 'resident' ? p.residencyYear : null };
  }
}
