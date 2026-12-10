import { Module } from '@nestjs/common';
import { CurriculumModule } from '../curriculum';
import { ProfileController } from './http/profile.controller';
import { PROFILES } from './repository/profiles';
import { DrizzleProfiles } from './repository/profiles.repository';
import { ProfileService } from './service/profile.service';

/** Owns the doctor's goal and (from R1-06) the plan and Today. Reads the catalogue through curriculum's service. */
@Module({
  imports: [CurriculumModule],
  controllers: [ProfileController],
  providers: [ProfileService, { provide: PROFILES, useClass: DrizzleProfiles }],
})
export class PathModule {}
