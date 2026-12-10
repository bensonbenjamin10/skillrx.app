import { Body, Controller, Get, Inject, Param, Put, UseGuards } from '@nestjs/common';
import { routes, type AdminDoctor } from '@skillrx/contracts';
import { parseBody, parseParams } from '../../../platform/contract';
import { DirectoryService } from '../service/directory.service';
import { AdminGuard } from './admin.guard';
import { CurrentDoctor } from './auth.guard';

const r = routes.identity;

/** Admin: what a doctor's public name carries beyond what they chose (credentials). */
@Controller()
@UseGuards(AdminGuard)
export class AdminDoctorsController {
  constructor(@Inject(DirectoryService) private readonly directory: DirectoryService) {}

  @Get(r.getDoctor.path)
  async getDoctor(@Param() params: unknown): Promise<AdminDoctor> {
    const p = parseParams(r.getDoctor.params, params);
    return r.getDoctor.response.parse(await this.directory.adminView(p.id));
  }

  @Put(r.setCredentials.path)
  async setCredentials(@CurrentDoctor() adminId: string, @Param() params: unknown, @Body() body: unknown): Promise<AdminDoctor> {
    const p = parseParams(r.setCredentials.params, params);
    const b = parseBody(r.setCredentials.body, body);
    return r.setCredentials.response.parse(await this.directory.setCredentials(p.id, b.credentials, adminId));
  }
}
