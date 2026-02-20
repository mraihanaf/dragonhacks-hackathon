import { Controller } from '@nestjs/common';
import { Implement, implement } from '@orpc/nest';
import { contract } from 'src/contract';
import { ORPCError } from '@orpc/server';
import { auth } from 'src/auth/auth';
import { protectedRoute } from 'src/common/middleware/protectedRoute';
import { detectLocationTypeFromUrl } from 'src/common/utils/detectLocationType';
import { EventsService } from './events.service';
import { StorageService } from 'src/storage/storage.service';
import { randomUUID } from 'node:crypto';

@Controller('')
export class EventsController {
  constructor(
    private readonly eventsService: EventsService,
    private readonly storageService: StorageService,
  ) {}

  @Implement(contract.events.getById)
  async getById() {
    return implement(contract.events.getById).handler(
      async ({ context, input }) => {
        const session = await auth.api.getSession({
          headers: context.request.headers,
        });
        const currentUserId = session?.user?.id;
        const result = await this.eventsService.getById(
          input.id,
          currentUserId,
        );
        if (!result) throw new ORPCError('NOT_FOUND');
        return result;
      },
    );
  }

  @Implement(contract.events.getAll)
  async getAll() {
    return implement(contract.events.getAll).handler(
      async ({ context, input }) => {
        const limit = input.limit ?? 20;
        return this.eventsService.getAll({
          category: input.category,
          visibility: input.visibility,
          type: input.type,
          title: input.title,
          locationType: input.locationType,
          limit,
          cursor: input.cursor,
        });
      },
    );
  }

  @Implement(contract.events.create)
  async create() {
    return implement(contract.events.create)
      .use(protectedRoute)
      .handler(async ({ context, input }) => {
        if (input.startAt >= input.endAt) {
          throw new ORPCError('BAD_REQUEST', {
            message: 'startAt must be before endAt',
          });
        }
        const locationType =
          input.locationType ?? detectLocationTypeFromUrl(input.locationUrl);
        await this.eventsService.create(context.session!.user.id, {
          ...input,
          locationType: locationType as 'ONLINE' | 'OFFLINE',
        });
      });
  }

  @Implement(contract.events.updateById)
  async updateById() {
    return implement(contract.events.updateById)
      .use(protectedRoute)
      .handler(async ({ context, input }) => {
        const { id, ...data } = input;
        const updated = await this.eventsService.updateById(
          id,
          context.session!.user.id,
          data,
        );
        if (!updated) throw new ORPCError('FORBIDDEN');
      });
  }

  @Implement(contract.events.deleteById)
  async deleteById() {
    return implement(contract.events.deleteById)
      .use(protectedRoute)
      .handler(async ({ context, input }) => {
        const result = await this.eventsService.deleteById(
          input.id,
          context.session!.user.id,
        );
        if (result === 'not_found') throw new ORPCError('NOT_FOUND');
        if (result === 'forbidden') throw new ORPCError('FORBIDDEN');
      });
  }

  @Implement(contract.events.getBannerUploadUrl)
  async getBannerUploadUrl() {
    return implement(contract.events.getBannerUploadUrl)
      .use(protectedRoute)
      .handler(async ({ context, input }) => {
        const key = `events/banners/${randomUUID()}`;
        const uploadUrl = await this.storageService.getPresignedUploadUrl({
          key,
        });
        return { uploadUrl, key };
      });
  }
}
