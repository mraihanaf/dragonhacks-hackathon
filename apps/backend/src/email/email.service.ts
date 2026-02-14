import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import type { Queue } from 'bullmq';

export interface SendEmailJobData {
  to: string;
  subject: string;
  body: string;
  html?: string;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  constructor(@InjectQueue('email') private readonly emailQueue: Queue) {}

  /**
   * Enqueue an email to be sent via SES.
   */
  async sendEmail(data: SendEmailJobData): Promise<void> {
    await this.emailQueue.add('send-email', data);
    this.logger.debug(`send-email job queued for ${data.to}`);
  }
}
