import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { WhatsappService } from './whatsapp.service';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'whatsapp',
    }),
  ],
  providers: [WhatsappService],
  exports: [
    BullModule.registerQueue({
      name: 'whatsapp',
    }),
    WhatsappService,
  ],
})
export class WhatsappModule {}
