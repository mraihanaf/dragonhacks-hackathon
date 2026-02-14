import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';
import type { SendEmailJobData } from './email.service';

@Processor('email')
export class EmailProcessor extends WorkerHost {
  private readonly logger = new Logger(EmailProcessor.name);
  private readonly ses: SESClient;
  private readonly fromAddress: string;

  constructor() {
    super();
    this.ses = new SESClient({
      region: process.env.SES_REGION ?? process.env.AWS_REGION ?? 'us-east-1',
      ...(process.env.SES_ACCESS_KEY && process.env.SES_SECRET_KEY
        ? {
            credentials: {
              accessKeyId: process.env.SES_ACCESS_KEY,
              secretAccessKey: process.env.SES_SECRET_KEY,
            },
          }
        : {}),
    });
    this.fromAddress =
      process.env.SES_FROM_ADDRESS ?? 'noreply@pathway.app';
  }

  async process(job: Job<SendEmailJobData>): Promise<void> {
    const { to, subject, body, html } = job.data;

    this.logger.debug(`Sending email to ${to}: "${subject}"`);

    const command = new SendEmailCommand({
      Source: this.fromAddress,
      Destination: {
        ToAddresses: [to],
      },
      Message: {
        Subject: { Data: subject, Charset: 'UTF-8' },
        Body: {
          ...(html
            ? { Html: { Data: html, Charset: 'UTF-8' } }
            : { Text: { Data: body, Charset: 'UTF-8' } }),
        },
      },
    });

    await this.ses.send(command);
    this.logger.debug(`Email sent to ${to}`);
  }
}
