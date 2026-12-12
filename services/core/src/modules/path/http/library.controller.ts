import { Controller, Get, Inject, Param, UseGuards } from '@nestjs/common';
import { routes, type LibraryResponse } from '@skillrx/contracts';
import { parseParams } from '../../../platform/contract';
import { AuthGuard, CurrentDoctor } from '../../identity';
import { LibraryService } from '../service/library.service';

const r = routes.path;

/** The Library tab (R1-36): the signed-in doctor's textbook, note by note, with where they stand in each. */
@Controller()
@UseGuards(AuthGuard)
export class LibraryController {
  constructor(@Inject(LibraryService) private readonly libraries: LibraryService) {}

  @Get(r.library.path)
  async library(@CurrentDoctor() doctorId: string): Promise<LibraryResponse> {
    return r.library.response.parse(await this.libraries.library(doctorId, null));
  }

  @Get(r.subjectLibrary.path)
  async subject(@CurrentDoctor() doctorId: string, @Param() params: unknown): Promise<LibraryResponse> {
    return r.subjectLibrary.response.parse(await this.libraries.library(doctorId, parseParams(r.subjectLibrary.params, params).subject));
  }
}
