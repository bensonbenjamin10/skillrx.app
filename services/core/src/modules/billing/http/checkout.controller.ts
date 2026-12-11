import { Body, Controller, Get, HttpCode, Inject, Param, Post, Req, UseGuards } from '@nestjs/common';
import { routes, type CheckoutResponse, type CheckoutStatusResponse, type EntitlementResponse } from '@skillrx/contracts';
import type { FastifyRequest } from 'fastify';
import { parseBody, parseParams } from '../../../platform/contract';
import { rawBodyOf } from '../../../platform/http';
import { AuthGuard, CurrentDoctor } from '../../identity';
import { CheckoutService } from '../service/checkout.service';
import { WebhooksService } from '../service/webhooks.service';

const r = routes.billing;

/** The signed-in doctor's plan and web checkout (spine step 13). */
@Controller()
@UseGuards(AuthGuard)
export class CheckoutController {
  constructor(@Inject(CheckoutService) private readonly checkout: CheckoutService) {}

  @Get(r.entitlement.path)
  async entitlement(@CurrentDoctor() doctorId: string): Promise<EntitlementResponse> {
    return r.entitlement.response.parse(await this.checkout.entitlement(doctorId));
  }

  @Post(r.checkout.path)
  @HttpCode(200)
  async start(@CurrentDoctor() doctorId: string, @Body() body: unknown): Promise<CheckoutResponse> {
    return r.checkout.response.parse(await this.checkout.start(doctorId, parseBody(r.checkout.body, body).planId));
  }

  @Post(r.verifyPayment.path)
  @HttpCode(200)
  async verify(@CurrentDoctor() doctorId: string, @Body() body: unknown): Promise<EntitlementResponse> {
    return r.verifyPayment.response.parse(await this.checkout.verify(doctorId, parseBody(r.verifyPayment.body, body)));
  }

  @Get(r.checkoutStatus.path)
  async status(@CurrentDoctor() doctorId: string, @Param() params: unknown): Promise<CheckoutStatusResponse> {
    return r.checkoutStatus.response.parse(await this.checkout.status(doctorId, parseParams(r.checkoutStatus.params, params).orderId));
  }
}

/** The payment gateway's and the store's webhooks: no doctor token; each is authenticated by its adapter. */
@Controller()
export class BillingWebhooksController {
  constructor(@Inject(WebhooksService) private readonly hooks: WebhooksService) {}

  @Post(r.paymentWebhook.path)
  @HttpCode(200)
  async payment(@Req() req: FastifyRequest, @Body() body: unknown): Promise<{ received: true }> {
    await this.hooks.payment(rawBodyOf(req), req.headers, body);
    return { received: true };
  }

  @Post(r.storeWebhook.path)
  @HttpCode(200)
  async store(@Req() req: FastifyRequest, @Body() body: unknown): Promise<{ received: true }> {
    await this.hooks.storeEvent(body, req.headers);
    return { received: true };
  }
}
