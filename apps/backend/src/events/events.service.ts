import { Injectable } from '@nestjs/common';
import type {
  EventCategory,
  EventLocationType,
  EventType,
  EventVisibility,
} from '../@generated/prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { StorageService } from 'src/storage/storage.service';
import {
  buildCursorPagination,
  buildPrismaCursorPaginationArgs,
} from 'src/common/utils/cursorPagination';

@Injectable()
export class EventsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  private async resolveBannerUrl(
    bannerMediaKey: string | null,
  ): Promise<string | null> {
    if (!bannerMediaKey) return null;
    try {
      return await this.storage.getPresignedDownloadUrl({
        key: bannerMediaKey,
      });
    } catch {
      return null;
    }
  }

  async getOwnerUserId(eventId: string): Promise<string | null> {
    const first = await this.prisma.eventOrganizer.findFirst({
      where: { eventId },
      orderBy: { createdAt: 'asc' },
      select: { userId: true },
    });
    return first?.userId ?? null;
  }

  async getById(id: string, currentUserId?: string) {
    const event = await this.prisma.event.findUnique({
      where: { id },
      include: {
        eventOrganizers: {
          include: { user: { select: { id: true, name: true, image: true } } },
        },
        eventRegistration: {
          include: { user: { select: { id: true, name: true, image: true } } },
        },
      },
    });
    if (!event) return null;

    const bannerUrl = await this.resolveBannerUrl(event.bannerMediaKey);

    let isOrganizer = false;
    type RegistrationOutput = {
      id: string;
      status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'WAITLIST';
      checkedInAt: Date | null;
      createdAt: Date;
    };
    let registration: RegistrationOutput | null = null;

    if (currentUserId) {
      const org = event.eventOrganizers.find((o) => o.userId === currentUserId);
      isOrganizer = !!org;
      const reg = event.eventRegistration.find(
        (r) => r.userId === currentUserId,
      );
      if (reg) {
        registration = {
          id: reg.id,
          status: reg.status as RegistrationOutput['status'],
          checkedInAt: reg.checkedInAt,
          createdAt: reg.createdAt,
        };
      }
    }

    return {
      id: event.id,
      name: event.name,
      description: event.description,
      startAt: event.startAt,
      endAt: event.endAt,
      bannerUrl,
      locationUrl: event.locationUrl,
      locationType: event.locationType as EventLocationType,
      requireApproval: event.requireApproval,
      capacity: event.capacity,
      visibility: event.visibility as EventVisibility,
      category: event.category as EventCategory,
      type: event.type as EventType,
      createdAt: event.createdAt,
      peopleRegistered: event.eventRegistration.map((r) => ({
        id: r.user.id,
        name: r.user.name,
        profilePictureUrl: r.user.image ?? null,
      })),
      organizers: event.eventOrganizers.map((o) => ({
        id: o.user.id,
        name: o.user.name,
        profilePictureUrl: o.user.image ?? null,
      })),
      user: { isOrganizer, registration },
    };
  }

  async getAll(params: {
    category?: EventCategory;
    visibility?: EventVisibility;
    type?: EventType;
    title?: string;
    locationType?: EventLocationType;
    limit: number;
    cursor?: string;
  }) {
    const { limit, cursor, ...filters } = params;
    const where = {};
    if (filters.category) Object.assign(where, { category: filters.category });
    if (filters.visibility)
      Object.assign(where, { visibility: filters.visibility });
    if (filters.type) Object.assign(where, { type: filters.type });
    if (filters.locationType)
      Object.assign(where, { locationType: filters.locationType });
    if (filters.title)
      Object.assign(where, { name: { contains: filters.title } });

    const cursorArgs = buildPrismaCursorPaginationArgs(cursor);
    const take = limit + 1;

    const rows = await this.prisma.event.findMany({
      where,
      ...cursorArgs,
      take,
      orderBy: { createdAt: 'desc' },
      include: {
        eventOrganizers: {
          include: { user: { select: { id: true, name: true, image: true } } },
        },
        eventRegistration: {
          include: { user: { select: { id: true, name: true, image: true } } },
        },
      },
    });

    const { items, nextCursor, hasNextPage } = buildCursorPagination(
      rows,
      limit,
      (e) => e.id,
    );

    const itemsWithBanner = await Promise.all(
      items.map(async (event) => {
        const bannerUrl = await this.resolveBannerUrl(event.bannerMediaKey);
        return {
          id: event.id,
          name: event.name,
          description: event.description,
          startAt: event.startAt,
          endAt: event.endAt,
          bannerUrl,
          locationUrl: event.locationUrl,
          locationType: event.locationType,
          requireApproval: event.requireApproval,
          capacity: event.capacity,
          visibility: event.visibility,
          category: event.category,
          type: event.type,
          createdAt: event.createdAt,
          peopleRegistered: event.eventRegistration.map((r) => ({
            id: r.user.id,
            name: r.user.name,
            profilePictureUrl: r.user.image ?? null,
          })),
          organizers: event.eventOrganizers.map((o) => ({
            id: o.user.id,
            name: o.user.name,
            profilePictureUrl: o.user.image ?? null,
          })),
        };
      }),
    );

    return {
      items: itemsWithBanner,
      nextCursor: nextCursor ?? undefined,
      hasNextPage,
    };
  }

  async create(
    userId: string,
    input: {
      name: string;
      description?: string | null;
      startAt: Date;
      endAt: Date;
      bannerMediaKey?: string | null;
      locationUrl: string;
      locationType: EventLocationType;
      requireApproval: boolean;
      capacity: number;
      visibility: EventVisibility;
      category: EventCategory;
      type: EventType;
    },
  ) {
    const event = await this.prisma.event.create({
      data: {
        name: input.name,
        description: input.description ?? undefined,
        startAt: input.startAt,
        endAt: input.endAt,
        bannerMediaKey: input.bannerMediaKey ?? undefined,
        locationUrl: input.locationUrl,
        locationType: input.locationType,
        requireApproval: input.requireApproval,
        capacity: input.capacity,
        visibility: input.visibility,
        category: input.category,
        type: input.type,
      },
    });
    await this.prisma.eventOrganizer.create({
      data: { eventId: event.id, userId },
    });
    return event;
  }

  async updateById(
    id: string,
    userId: string,
    input: {
      name: string;
      description?: string | null;
      startAt: Date;
      endAt: Date;
      bannerMediaKey?: string | null;
      locationUrl: string;
      locationType: EventLocationType;
      requireApproval: boolean;
      capacity: number;
      visibility: EventVisibility;
      category: EventCategory;
      type: EventType;
    },
  ) {
    const organizer = await this.prisma.eventOrganizer.findUnique({
      where: { eventId_userId: { eventId: id, userId } },
    });
    if (!organizer) return false;

    await this.prisma.event.update({
      where: { id },
      data: {
        name: input.name,
        description: input.description ?? undefined,
        startAt: input.startAt,
        endAt: input.endAt,
        bannerMediaKey: input.bannerMediaKey ?? undefined,
        locationUrl: input.locationUrl,
        locationType: input.locationType,
        requireApproval: input.requireApproval,
        capacity: input.capacity,
        visibility: input.visibility,
        category: input.category,
        type: input.type,
      },
    });
    return true;
  }

  async deleteById(
    id: string,
    userId: string,
  ): Promise<'deleted' | 'not_found' | 'forbidden'> {
    const event = await this.prisma.event.findUnique({
      where: { id },
      include: { eventOrganizers: { orderBy: { createdAt: 'asc' } } },
    });
    if (!event) return 'not_found';

    const ownerId = event.eventOrganizers[0]?.userId ?? null;
    if (ownerId !== userId) return 'forbidden';

    if (event.bannerMediaKey) {
      try {
        await this.storage.deleteObject({ key: event.bannerMediaKey });
      } catch {
        // s3 wrr
      }
    }
    await this.prisma.event.delete({ where: { id } });
    return 'deleted';
  }
}
