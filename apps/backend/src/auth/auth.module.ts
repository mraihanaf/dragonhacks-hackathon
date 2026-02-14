import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { PrismaModule } from 'src/prisma/prisma.module';
import { PrismaService } from 'src/prisma/prisma.service';
import { WhatsappModule } from 'src/whatsapp/whatsapp.module';
import { NotificationModule } from 'src/notification/notification.module';

@Module({
  imports: [PrismaModule, WhatsappModule, NotificationModule],
  controllers: [AuthController],
  providers: [AuthService, PrismaService],
  exports: [AuthService],
})
export class AuthModule {}
