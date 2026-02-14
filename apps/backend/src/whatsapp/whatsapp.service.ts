import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import type { Queue } from 'bullmq';

@Injectable()
export class WhatsappService {
  private readonly logger = new Logger(WhatsappService.name);

  constructor(
    @InjectQueue('whatsapp') private readonly whatsappQueue: Queue,
  ) {}

  /**
   * Enqueue a WhatsApp message to a phone number or JID.
   * @param to - E.164 phone number (e.g. 6281234567890) or full JID (e.g. 123@g.us)
   * @param text - Message body
   */
  async sendMessage(to: string, text: string): Promise<void> {
    await this.whatsappQueue.add('send-message', {
      to: to.replace(/^\+/, ''),
      text,
    });
    this.logger.debug(`send-message job queued for ${to}`);
  }
}
