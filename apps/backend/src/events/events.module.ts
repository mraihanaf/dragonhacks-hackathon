import { Module } from '@nestjs/common';
import { EventsService } from './events.service';
import { EventsController } from './events.controller';
import { AnnouncementsModule } from './announcements/announcements.module';
import { RegistrationsModule } from './registrations/registrations.module';
import { OrganizersModule } from './organizers/organizers.module';
import { PrismaModule } from 'src/prisma/prisma.module';
import { StorageModule } from 'src/storage/storage.module';

@Module({
  imports: [
    AnnouncementsModule,
    RegistrationsModule,
    OrganizersModule,
    PrismaModule,
    StorageModule,
  ],
  providers: [EventsService],
  controllers: [EventsController],
})
export class EventsModule {}
