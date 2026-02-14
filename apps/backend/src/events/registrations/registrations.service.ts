import { Injectable } from '@nestjs/common';
import { ORPCError } from '@orpc/server';
import type { RegistrationStatus } from '../../@generated/prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { buildCursorPagination, buildPrismaCursorPaginationArgs } from 'src/common/utils/cursorPagination';

@Injectable()
export class RegistrationsService {
  constructor(private readonly prisma: PrismaService) {}

  async isOrganizer(eventId: string, userId: string): Promise<boolean> {
    const org = await this.prisma.eventOrganizer.findUnique({
      where: { eventId_userId: { eventId, userId } },
    });
    return !!org;
  }

  async register(eventId: string, userId: string): Promise<{ id: string; status: RegistrationStatus }> {
    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
      include: {
        eventOrganizers: { where: { userId } },
        eventRegistration: { where: { status: 'APPROVED' } },
        _count: { select: { eventRegistration: true } },
      },
    });
    if (!event) throw new ORPCError('NOT_FOUND');

    if (event.eventOrganizers.some((o) => o.userId === userId)) {
      throw new ORPCError('FORBIDDEN', { message: 'Organizers cannot register for their own event' });
    }

    const existing = await this.prisma.eventRegistration.findUnique({
      where: { eventId_userId: { eventId, userId } },
    });
    if (existing) throw new ORPCError('BAD_REQUEST', { message: 'Already registered' });

    const approvedCount = event.eventRegistration.length;
    if (approvedCount >= event.capacity && !event.requireApproval) {
      throw new ORPCError('BAD_REQUEST', { message: 'Event at capacity' });
    }

    const status: RegistrationStatus = event.requireApproval ? 'PENDING' : 'APPROVED';
    const registration = await this.prisma.eventRegistration.create({
      data: { eventId, userId, status },
    });
    return { id: registration.id, status: registration.status };
  }

  async unregister(eventId: string, userId: string): Promise<void> {
    const deleted = await this.prisma.eventRegistration.deleteMany({
      where: { eventId, userId },
    });
    if (deleted.count === 0) throw new ORPCError('NOT_FOUND');
  }

  async registerAttendance(eventId: string, registrationId: string, organizerUserId: string): Promise<void> {
    const reg = await this.prisma.eventRegistration.findFirst({
      where: { id: registrationId, eventId },
    });
    if (!reg) throw new ORPCError('NOT_FOUND');

    const isOrg = await this.isOrganizer(eventId, organizerUserId);
    if (!isOrg) throw new ORPCError('FORBIDDEN');

    await this.prisma.eventRegistration.update({
      where: { id: registrationId },
      data: { checkedInAt: new Date() },
    });
  }

  async unregisterAttendance(eventId: string, registrationId: string, organizerUserId: string): Promise<void> {
    const reg = await this.prisma.eventRegistration.findFirst({
      where: { id: registrationId, eventId },
    });
    if (!reg) throw new ORPCError('NOT_FOUND');

    const isOrg = await this.isOrganizer(eventId, organizerUserId);
    if (!isOrg) throw new ORPCError('FORBIDDEN');

    await this.prisma.eventRegistration.update({
      where: { id: registrationId },
      data: { checkedInAt: null },
    });
  }

  async approveRegistration(eventId: string, registrationId: string, organizerUserId: string): Promise<void> {
    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
      include: { eventRegistration: { where: { status: 'APPROVED' } } },
    });
    if (!event) throw new ORPCError('NOT_FOUND');

    const isOrg = await this.isOrganizer(eventId, organizerUserId);
    if (!isOrg) throw new ORPCError('FORBIDDEN');

    const reg = await this.prisma.eventRegistration.findFirst({
      where: { id: registrationId, eventId },
    });
    if (!reg) throw new ORPCError('NOT_FOUND');
    if (reg.status !== 'PENDING' && reg.status !== 'WAITLIST') throw new ORPCError('NOT_FOUND');

    if (event.eventRegistration.length >= event.capacity) {
      throw new ORPCError('BAD_REQUEST', { message: 'Event at capacity' });
    }

    await this.prisma.eventRegistration.update({
      where: { id: registrationId },
      data: { status: 'APPROVED' },
    });
  }

  async rejectRegistration(eventId: string, registrationId: string, organizerUserId: string): Promise<void> {
    const isOrg = await this.isOrganizer(eventId, organizerUserId);
    if (!isOrg) throw new ORPCError('FORBIDDEN');

    const reg = await this.prisma.eventRegistration.findFirst({
      where: { id: registrationId, eventId },
    });
    if (!reg) throw new ORPCError('NOT_FOUND');
    if (reg.status !== 'PENDING' && reg.status !== 'WAITLIST') throw new ORPCError('NOT_FOUND');

    await this.prisma.eventRegistration.update({
      where: { id: registrationId },
      data: { status: 'REJECTED' },
    });
  }

  async getAllRegistrationsByEventId(eventId: string, organizerUserId: string, cursor?: string, limit = 20) {
    const isOrg = await this.isOrganizer(eventId, organizerUserId);
    if (!isOrg) throw new ORPCError('FORBIDDEN');

    const cursorArgs = buildPrismaCursorPaginationArgs(cursor);
    const take = limit + 1;

    const rows = await this.prisma.eventRegistration.findMany({
      where: { eventId },
      ...cursorArgs,
      take,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, image: true } },
      },
    });

    const { items, nextCursor, hasNextPage } = buildCursorPagination(rows, limit, (r) => r.id);

    return {
      items: items.map((r) => ({
        id: r.id,
        status: r.status,
        checkedInAt: r.checkedInAt ?? null,
        user: {
          id: r.user.id,
          name: r.user.name,
          profilePictureUrl: r.user.image ?? null,
        },
        createdAt: r.createdAt,
      })),
      nextCursor: nextCursor ?? undefined,
      hasNextPage,
    };
  }
}
