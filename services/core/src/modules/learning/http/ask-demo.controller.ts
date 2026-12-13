import { Body, Controller, Header, HttpCode, Inject, Post, UseGuards } from '@nestjs/common';
import { type AskDemoResponse, routes } from '@skillrx/contracts';
import { parseBody } from '../../../platform/contract';
import { AskDemoService } from '../service/ask-demo.service';
import { WebsiteKeyGuard } from '../../../platform/website-key.guard';

const r = routes.publicSite;

/**
 * The website's Ask Rx demo (ADR-0021): a visitor's typed question, sent by the site's server with its key. No
 * sign-in. It spends a model call, so it is never cached and is capped per visitor, per address and per day.
 */
@Controller()
@UseGuards(WebsiteKeyGuard)
export class AskDemoController {
  constructor(@Inject(AskDemoService) private readonly demo: AskDemoService) {}

  @Post(r.askDemo.path)
  @HttpCode(200)
  @Header('cache-control', 'no-store')
  async ask(@Body() body: unknown): Promise<AskDemoResponse> {
    return r.askDemo.response.parse(await this.demo.ask(parseBody(r.askDemo.body, body)));
  }
}
