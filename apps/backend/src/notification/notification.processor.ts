import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { PrismaService } from 'src/prisma/prisma.service';
import {
  NotificationService,
  type EventReminderJobData,
} from './notification.service';

@Processor('notification')
export class NotificationProcessor extends WorkerHost {
  private readonly logger = new Logger(NotificationProcessor.name);

  constructor(
    private readonly notificationService: NotificationService,
    private readonly prisma: PrismaService,
  ) {
    super();
  }

  async process(job: Job): Promise<void> {
    switch (job.name) {
      case 'event-reminder': {
        await this.handleEventReminder(job.data as EventReminderJobData);
        break;
      }
      default:
        this.logger.warn(`Unknown job name: ${job.name}`);
    }
  }

  private async handleEventReminder(data: EventReminderJobData): Promise<void> {
    const { userId, eventId } = data;

    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
      select: { name: true, startAt: true, locationUrl: true },
    });
    if (!event) {
      this.logger.warn(`event-reminder: event ${eventId} not found, skipping`);
      return;
    }

    const startFormatted = event.startAt.toLocaleString('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });

    const subject = `Reminder: "${event.name}" starts tomorrow!`;
    const body = [
      `Hi! Just a reminder that "${event.name}" is starting tomorrow.`,
      ``,
      `When: ${startFormatted}`,
      `Where: ${event.locationUrl}`,
      ``,
      `See you there!`,
    ].join('\n');

    const whatsappText = `📅 Reminder: *${event.name}* starts tomorrow (${startFormatted}).\n${event.locationUrl}`;

    await this.notificationService.notifyUser(userId, {
      subject,
      body,
      whatsappText,
    });

    this.logger.debug(
      `event-reminder sent for user=${userId} event=${eventId}`,
    );
  }
}
