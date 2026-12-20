import { Body, Controller, Headers, HttpCode, Inject, Post } from '@nestjs/common';
import { routes } from '@skillrx/contracts';
import { parseBody } from '../../../platform/contract';
import { WhatsAppInboundService } from '../service/whatsapp-inbound.service';
import { formFields } from './form-fields';

const r = routes.messaging;

/** A message a doctor sent to our WhatsApp sender: no doctor token; the adapter checks Twilio's signature. */
@Controller()
export class WhatsAppInboundController {
  constructor(@Inject(WhatsAppInboundService) private readonly inbound: WhatsAppInboundService) {}

  @Post(r.whatsappInbound.path)
  @HttpCode(204)
  async receive(@Body() body: unknown, @Headers('x-twilio-signature') signature: string | undefined): Promise<void> {
    await this.inbound.receive(parseBody(r.whatsappInbound.body, formFields(body)), signature);
  }
}
