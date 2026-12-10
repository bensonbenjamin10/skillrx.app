import { Module } from '@nestjs/common';
import { OnboardingOptionsController } from './http/onboarding-options.controller';
import { CatalogueService } from './service/catalogue.service';

/** Owns the reference catalogue: stages, specialties, textbooks, exams and their calendars. */
@Module({
  controllers: [OnboardingOptionsController],
  providers: [CatalogueService],
  exports: [CatalogueService],
})
export class CurriculumModule {}
