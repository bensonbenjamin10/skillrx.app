import { Controller, Get, Inject, UseGuards } from '@nestjs/common';
import { routes, type OnboardingOptions } from '@skillrx/contracts';
import { AuthGuard } from '../../identity';
import { CatalogueService } from '../service/catalogue.service';

@Controller()
@UseGuards(AuthGuard)
export class OnboardingOptionsController {
  constructor(@Inject(CatalogueService) private readonly catalogue: CatalogueService) {}

  @Get(routes.curriculum.onboardingOptions.path)
  options(): OnboardingOptions {
    return routes.curriculum.onboardingOptions.response.parse(this.catalogue.options());
  }
}
