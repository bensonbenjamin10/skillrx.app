import { Body, Controller, Get, HttpCode, Inject, Param, Post, UseGuards } from '@nestjs/common';
import { routes, type AdminDeletionPreview, type AdminErasures, type KeepAccountResponse, type RequestDeletionResponse } from '@skillrx/contracts';
import { parseBody, parseParams } from '../../../platform/contract';
import { AccountDeletionAdminService } from '../service/account-deletion-admin.service';
import { AccountDeletionService } from '../service/account-deletion.service';
import { AdminGuard } from './admin.guard';
import { CurrentDoctor } from './auth.guard';

const r = routes.account;

/** Admin: account deletions on record, and one started or withdrawn for a doctor who asked the team (R1-43 part 3). */
@Controller()
@UseGuards(AdminGuard)
export class AdminAccountDeletionsController {
  constructor(
    @Inject(AccountDeletionAdminService) private readonly admin: AccountDeletionAdminService,
    @Inject(AccountDeletionService) private readonly deletion: AccountDeletionService,
  ) {}

  @Get(r.adminErasures.path)
  async list(): Promise<AdminErasures> {
    return r.adminErasures.response.parse(await this.admin.list());
  }

  @Post(r.adminPreview.path)
  @HttpCode(200)
  async preview(@Body() body: unknown): Promise<AdminDeletionPreview> {
    return r.adminPreview.response.parse(await this.admin.preview(parseBody(r.adminPreview.body, body).phone));
  }

  @Post(r.adminRequest.path)
  @HttpCode(200)
  async request(@CurrentDoctor() adminId: string, @Param() params: unknown, @Body() body: unknown): Promise<RequestDeletionResponse> {
    const p = parseParams(r.adminRequest.params, params);
    const b = parseBody(r.adminRequest.body, body);
    return r.adminRequest.response.parse(await this.deletion.ask(p.id, b.requestId, new Date(), { adminId }));
  }

  @Post(r.adminKeep.path)
  @HttpCode(200)
  async keep(@CurrentDoctor() adminId: string, @Param() params: unknown): Promise<KeepAccountResponse> {
    const p = parseParams(r.adminKeep.params, params);
    return r.adminKeep.response.parse(await this.deletion.keep(p.id, { adminId }));
  }
}
