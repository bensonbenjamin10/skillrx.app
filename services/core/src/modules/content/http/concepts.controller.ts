import { Controller, Get, Inject, Param, Query, UseGuards } from '@nestjs/common';
import { ConceptPlacesQuery, routes, type Backlinks, type ConceptPlaces } from '@skillrx/contracts';
import { parseBody, parseParams } from '../../../platform/contract';
import { AuthGuard, CurrentDoctor } from '../../identity';
import { ConceptPlacesService } from '../service/concept-places.service';

const r = routes.concepts;

/** Where a concept comes up (R1-20c): "Also in" on its peek, and a note's backlinks. Her book, her depth; no meter. */
@Controller()
@UseGuards(AuthGuard)
export class ConceptsController {
  constructor(@Inject(ConceptPlacesService) private readonly places: ConceptPlacesService) {}

  @Get(r.places.path)
  async also(@CurrentDoctor() doctorId: string, @Param() params: unknown, @Query() query: unknown): Promise<ConceptPlaces> {
    const { slug } = parseParams(r.places.params, params);
    return r.places.response.parse(await this.places.places(doctorId, slug, parseBody(ConceptPlacesQuery, query ?? {}).from));
  }

  @Get(r.backlinks.path)
  async backlinks(@CurrentDoctor() doctorId: string, @Param() params: unknown): Promise<Backlinks> {
    return r.backlinks.response.parse(await this.places.backlinks(doctorId, parseParams(r.backlinks.params, params).slug));
  }
}
