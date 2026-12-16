import { Body, Controller, HttpCode, Inject, Param, Post, UseGuards } from '@nestjs/common';
import { routes, type AdminGrantPreview, type AdminGrantResult } from '@skillrx/contracts';
import { parseBody, parseParams } from '../../../platform/contract';
import { AdminGuard, CurrentDoctor } from '../../identity';
import { AdminGrantsService } from '../service/grants.service';

const r = routes.billing;

/** Admin: a plan given to an account, and grants ended (R1-185; the connector's `grant_plan` and `revoke_grant`). */
@Controller()
@UseGuards(AdminGuard)
export class AdminGrantsController {
  constructor(@Inject(AdminGrantsService) private readonly grants: AdminGrantsService) {}

  @Post(r.adminGrantPreview.path)
  @HttpCode(200)
  async preview(@Body() body: unknown): Promise<AdminGrantPreview> {
    return r.adminGrantPreview.response.parse(await this.grants.preview(parseBody(r.adminGrantPreview.body, body).phone));
  }

  @Post(r.adminGrant.path)
  @HttpCode(200)
  async grant(@CurrentDoctor() adminId: string, @Param() params: unknown, @Body() body: unknown): Promise<AdminGrantResult> {
    const p = parseParams(r.adminGrant.params, params);
    return r.adminGrant.response.parse(await this.grants.grant(adminId, p.id, parseBody(r.adminGrant.body, body)));
  }

  @Post(r.adminRevokeGrants.path)
  @HttpCode(200)
  async revoke(@CurrentDoctor() adminId: string, @Param() params: unknown, @Body() body: unknown): Promise<AdminGrantResult> {
    const p = parseParams(r.adminRevokeGrants.params, params);
    return r.adminRevokeGrants.response.parse(await this.grants.revoke(adminId, p.id, parseBody(r.adminRevokeGrants.body, body).reason));
  }
}
