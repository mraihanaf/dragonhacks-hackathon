import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class OrganizersService {
  constructor(private readonly prisma: PrismaService) {}

  async getOwnerUserId(eventId: string): Promise<string | null> {
    const first = await this.prisma.eventOrganizer.findFirst({
      where: { eventId },
      orderBy: { createdAt: 'asc' },
      select: { userId: true },
    });
    return first?.userId ?? null;
  }

  async isOrganizer(eventId: string, userId: string): Promise<boolean> {
    const org = await this.prisma.eventOrganizer.findUnique({
      where: { eventId_userId: { eventId, userId } },
    });
    return !!org;
  }

  /** Resolve user identifier (email or phone) to userId */
  async resolveUserId(identifier: string): Promise<string | null> {
    const user = await this.prisma.user.findFirst({
      where: {
        OR: [{ email: identifier }, { phoneNumber: identifier }],
      },
      select: { id: true },
    });
    return user?.id ?? null;
  }

  async addOrganizer(
    eventId: string,
    identifier: string,
    callerUserId: string,
  ): Promise<
    | 'ok'
    | 'event_not_found'
    | 'forbidden'
    | 'user_not_found'
    | 'already_organizer'
  > {
    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
    });
    if (!event) return 'event_not_found';

    const isCallerOrganizer = await this.isOrganizer(eventId, callerUserId);
    if (!isCallerOrganizer) return 'forbidden';

    const userId = await this.resolveUserId(identifier);
    if (!userId) return 'user_not_found';

    const existing = await this.prisma.eventOrganizer.findUnique({
      where: { eventId_userId: { eventId, userId } },
    });
    if (existing) return 'already_organizer';

    await this.prisma.eventOrganizer.create({
      data: { eventId, userId },
    });
    return 'ok';
  }

  async removeOrganizer(
    eventId: string,
    userId: string,
    callerUserId: string,
  ): Promise<
    'ok' | 'event_not_found' | 'forbidden' | 'cannot_remove_owner' | 'not_found'
  > {
    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
    });
    if (!event) return 'event_not_found';

    const isCallerOrganizer = await this.isOrganizer(eventId, callerUserId);
    if (!isCallerOrganizer) return 'forbidden';

    const ownerId = await this.getOwnerUserId(eventId);
    if (ownerId === userId) return 'cannot_remove_owner';

    const deleted = await this.prisma.eventOrganizer.deleteMany({
      where: { eventId, userId },
    });
    return deleted.count > 0 ? 'ok' : 'not_found';
  }
}
