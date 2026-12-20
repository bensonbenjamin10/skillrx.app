import { Body, Controller, Delete, Get, HttpCode, Inject, Post, Put, UseGuards } from '@nestjs/common';
import { routes, type NotificationSettings } from '@skillrx/contracts';
import { parseBody } from '../../../platform/contract';
import { AuthGuard, CurrentDoctor } from '../../identity';
import { NotificationsService } from '../service/notifications.service';

const r = routes.engagement;

/** Me → Notifications (R1-212): the signed-in doctor's reminder, comeback and wins, and the pause. */
@Controller()
@UseGuards(AuthGuard)
export class NotificationsController {
  constructor(@Inject(NotificationsService) private readonly notifications: NotificationsService) {}

  @Get(r.notifications.path)
  async get(@CurrentDoctor() doctorId: string): Promise<NotificationSettings> {
    return r.notifications.response.parse(await this.notifications.get(doctorId));
  }

  @Put(r.saveNotifications.path)
  async save(@CurrentDoctor() doctorId: string, @Body() body: unknown): Promise<NotificationSettings> {
    return r.saveNotifications.response.parse(await this.notifications.save(doctorId, parseBody(r.saveNotifications.body, body)));
  }

  @Post(r.pause.path)
  @HttpCode(200)
  async pause(@CurrentDoctor() doctorId: string, @Body() body: unknown): Promise<NotificationSettings> {
    return r.pause.response.parse(await this.notifications.pause(doctorId, parseBody(r.pause.body, body)));
  }

  @Delete(r.resume.path)
  async resume(@CurrentDoctor() doctorId: string): Promise<NotificationSettings> {
    return r.resume.response.parse(await this.notifications.resume(doctorId));
  }
}
