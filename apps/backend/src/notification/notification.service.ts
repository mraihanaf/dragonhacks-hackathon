import { Injectable, Logger } from '@nestjs/common';
import { EmailService } from 'src/email/email.service';
import { WhatsappService } from 'src/whatsapp/whatsapp.service';
import { InjectQueue } from '@nestjs/bullmq';
import type { Queue } from 'bullmq';
import { PrismaService } from 'src/prisma/prisma.service';

export interface NotifyUserPayload {
  subject: string;
  body: string;
  html?: string;
  whatsappText?: string;
}

export interface EventReminderJobData {
  userId: string;
  eventId: string;
}

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(
    private readonly emailService: EmailService,
    private readonly whatsappService: WhatsappService,
    private readonly prisma: PrismaService,
    @InjectQueue('notification') private readonly notificationQueue: Queue,
  ) {}

  /**
   * Send a notification to a user via email and WhatsApp (best-effort for each channel).
   */
  async notifyUser(userId: string, payload: NotifyUserPayload): Promise<void> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, phoneNumber: true, name: true },
    });
    if (!user) {
      this.logger.warn(`Cannot notify: user ${userId} not found`);
      return;
    }

    // Email
    if (user.email) {
      await this.emailService
        .sendEmail({
          to: user.email,
          subject: payload.subject,
          body: payload.body,
          html: payload.html,
        })
        .catch((err) =>
          this.logger.error(`Failed to queue email for ${userId}`, err),
        );
    }

    // WhatsApp
    if (user.phoneNumber && payload.whatsappText) {
      await this.whatsappService
        .sendMessage(user.phoneNumber, payload.whatsappText)
        .catch((err) =>
          this.logger.error(`Failed to queue WhatsApp for ${userId}`, err),
        );
    }
  }

  /**
   * Notify multiple users at once (e.g. all registrants of an event).
   */
  async notifyUsers(
    userIds: string[],
    payload: NotifyUserPayload,
  ): Promise<void> {
    await Promise.allSettled(userIds.map((id) => this.notifyUser(id, payload)));
  }

  /**
   * Schedule a reminder notification 1 day before an event starts.
   * Uses BullMQ delayed jobs — if the event is less than 1 day away, sends immediately.
   */
  async scheduleEventReminder(userId: string, eventId: string): Promise<void> {
    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
      select: { startAt: true, name: true },
    });
    if (!event) return;

    const oneDayBefore = event.startAt.getTime() - 24 * 60 * 60 * 1000;
    const delay = Math.max(0, oneDayBefore - Date.now());

    await this.notificationQueue.add(
      'event-reminder',
      { userId, eventId } satisfies EventReminderJobData,
      {
        delay,
        jobId: `event-reminder:${eventId}:${userId}`,
        removeOnComplete: true,
      },
    );

    this.logger.debug(
      `Scheduled event-reminder for user=${userId} event=${eventId} delay=${Math.round(delay / 1000)}s`,
    );
  }

  /**
   * Cancel a scheduled reminder (e.g. user unregistered).
   */
  async cancelEventReminder(userId: string, eventId: string): Promise<void> {
    const jobId = `event-reminder:${eventId}:${userId}`;
    const job = await this.notificationQueue.getJob(jobId);
    if (job) {
      await job.remove();
      this.logger.debug(`Cancelled event-reminder jobId=${jobId}`);
    }
  }
}
