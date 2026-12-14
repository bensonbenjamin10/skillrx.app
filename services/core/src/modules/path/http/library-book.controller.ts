import { Controller, Get, Inject, Param, UseGuards } from '@nestjs/common';
import { routes, type LibraryContentsResponse, type LibraryHomeResponse, type LibraryPartResponse, type LibraryStatesResponse } from '@skillrx/contracts';
import { parseParams } from '../../../platform/contract';
import { AuthGuard, CurrentDoctor } from '../../identity';
import { LibraryBookService } from '../service/library-book.service';

const r = routes.path;

/** The Library at full-book scale (R1-95): Home, a part, the contents Find runs over, and the doctor's states. */
@Controller()
@UseGuards(AuthGuard)
export class LibraryBookController {
  constructor(@Inject(LibraryBookService) private readonly library: LibraryBookService) {}

  @Get(r.libraryHome.path)
  async home(@CurrentDoctor() doctorId: string, @Param() params: unknown): Promise<LibraryHomeResponse> {
    return r.libraryHome.response.parse(await this.library.home(doctorId, parseParams(r.libraryHome.params, params).subject));
  }

  @Get(r.libraryPart.path)
  async part(@CurrentDoctor() doctorId: string, @Param() params: unknown): Promise<LibraryPartResponse> {
    const p = parseParams(r.libraryPart.params, params);
    return r.libraryPart.response.parse(await this.library.part(doctorId, p.subject, p.number));
  }

  @Get(r.libraryContents.path)
  async contents(@CurrentDoctor() doctorId: string, @Param() params: unknown): Promise<LibraryContentsResponse> {
    return r.libraryContents.response.parse(await this.library.contents(doctorId, parseParams(r.libraryContents.params, params).subject));
  }

  @Get(r.libraryStates.path)
  async states(@CurrentDoctor() doctorId: string, @Param() params: unknown): Promise<LibraryStatesResponse> {
    return r.libraryStates.response.parse(await this.library.states(doctorId, parseParams(r.libraryStates.params, params).subject));
  }
}
