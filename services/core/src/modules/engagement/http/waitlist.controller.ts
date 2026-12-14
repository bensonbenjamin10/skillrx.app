import { Body, Controller, Header, HttpCode, Inject, Post, UseGuards } from '@nestjs/common';
import { routes, type WaitlistResponse } from '@skillrx/contracts';
import { parseBody } from '../../../platform/contract';
import { WebsiteKeyGuard } from '../../../platform/website-key.guard';
import { WaitlistService } from '../service/waitlist.service';

const r = routes.publicSite;

/**
 * The website's "Tell me when it opens" (ADR-0022): sent by the site's server with its key. No sign-in. Never cached.
 * Off (DEPENDENCY_UNAVAILABLE) unless WAITLIST_ENABLED and WAITLIST_KEY are set.
 */
@Controller()
@UseGuards(WebsiteKeyGuard)
export class WaitlistController {
  constructor(@Inject(WaitlistService) private readonly list: WaitlistService) {}

  @Post(r.waitlistJoin.path)
  @HttpCode(200)
  @Header('cache-control', 'no-store')
  async join(@Body() body: unknown): Promise<WaitlistResponse> {
    return r.waitlistJoin.response.parse(await this.list.join(parseBody(r.waitlistJoin.body, body)));
  }

  @Post(r.waitlistLeave.path)
  @HttpCode(200)
  @Header('cache-control', 'no-store')
  async leave(@Body() body: unknown): Promise<WaitlistResponse> {
    return r.waitlistLeave.response.parse(await this.list.leave(parseBody(r.waitlistLeave.body, body)));
  }
}
