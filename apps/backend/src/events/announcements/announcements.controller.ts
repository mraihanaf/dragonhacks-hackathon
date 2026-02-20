import { Controller } from '@nestjs/common';
import { Implement, implement } from '@orpc/nest';
import { contract } from 'src/contract';
import { protectedRoute } from 'src/common/middleware/protectedRoute';
import { AnnouncementsService } from './announcements.service';

@Controller('')
export class AnnouncementsController {
  constructor(private readonly announcementsService: AnnouncementsService) {}

  @Implement(contract.events.announcements.create)
  async create() {
    return implement(contract.events.announcements.create)
      .use(protectedRoute)
      .handler(async ({ context, input }) => {
        await this.announcementsService.create(
          input.eventId,
          context.session!.user.id,
          input.title,
          input.content,
        );
      });
  }

  @Implement(contract.events.announcements.getByEventId)
  async getByEventId() {
    return implement(contract.events.announcements.getByEventId).handler(
      async ({ input }) => {
        return this.announcementsService.getByEventId(input.eventId);
      },
    );
  }
}
