import { Body, Controller, Headers, HttpCode, Inject, Post } from '@nestjs/common';
import { routes } from '@skillrx/contracts';
import { parseBody } from '../../../platform/contract';
import { DeliveryReceiptsService } from '../service/receipts.service';
import { formFields } from './form-fields';

const r = routes.messaging;

/** Twilio's delivery status for each WhatsApp message: no doctor token; the adapter checks Twilio's signature. */
@Controller()
export class WhatsAppStatusController {
  constructor(@Inject(DeliveryReceiptsService) private readonly receipts: DeliveryReceiptsService) {}

  @Post(r.whatsappStatus.path)
  @HttpCode(204)
  async status(@Body() body: unknown, @Headers('x-twilio-signature') signature: string | undefined): Promise<void> {
    await this.receipts.whatsappStatus(parseBody(r.whatsappStatus.body, formFields(body)), signature);
  }
}
