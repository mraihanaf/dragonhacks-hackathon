import { Injectable, Logger } from '@nestjs/common';
import { ORPCError } from '@orpc/server';
import { PrismaService } from 'src/prisma/prisma.service';
import { NotificationService } from 'src/notification/notification.service';

@Injectable()
export class AnnouncementsService {
  private readonly logger = new Logger(AnnouncementsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationService: NotificationService,
  ) {}

  async create(
    eventId: string,
    organizerUserId: string,
    title: string,
    content: string,
  ) {
    const organizer = await this.prisma.eventOrganizer.findUnique({
      where: { eventId_userId: { eventId, userId: organizerUserId } },
    });
    if (!organizer) {
      throw new ORPCError('FORBIDDEN', {
        message: 'Only organizers can create announcements',
      });
    }

    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
      select: { name: true },
    });
    if (!event) throw new ORPCError('NOT_FOUND');

    const announcement = await this.prisma.announcement.create({
      data: { eventId, title, content },
    });

    const registrations = await this.prisma.eventRegistration.findMany({
      where: { eventId, status: 'APPROVED' },
      select: { userId: true },
    });

    const userIds = registrations.map((r) => r.userId);

    if (userIds.length > 0) {
      const subject = `[${event.name}] ${title}`;
      const body = `New announcement for "${event.name}":\n\n${title}\n\n${content}`;
      const whatsappText = `📢 *${event.name}*\n\n*${title}*\n${content}`;

      await this.notificationService.notifyUsers(userIds, {
        subject,
        body,
        whatsappText,
      });

      this.logger.debug(
        `Announcement "${title}" for event ${eventId} sent to ${userIds.length} users`,
      );
    }

    return announcement;
  }

  async getByEventId(eventId: string) {
    const items = await this.prisma.announcement.findMany({
      where: { eventId },
      orderBy: { createdAt: 'desc' },
      select: { id: true, title: true, content: true, createdAt: true },
    });
    return { items };
  }
}
