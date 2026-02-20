import { Controller } from '@nestjs/common';
import { Implement, implement } from '@orpc/nest';
import { contract } from 'src/contract';
import { ORPCError } from '@orpc/server';
import { protectedRoute } from 'src/common/middleware/protectedRoute';
import { OrganizersService } from './organizers.service';

@Controller('')
export class OrganizersController {
  constructor(private readonly organizersService: OrganizersService) {}

  @Implement(contract.events.organizers.addOrganizer)
  async addOrganizer() {
    return implement(contract.events.organizers.addOrganizer)
      .use(protectedRoute)
      .handler(async ({ context, input }) => {
        const result = await this.organizersService.addOrganizer(
          input.eventId,
          input.user,
          context.session!.user.id,
        );
        if (result === 'event_not_found') throw new ORPCError('NOT_FOUND');
        if (result === 'forbidden') throw new ORPCError('FORBIDDEN');
        if (result === 'user_not_found')
          throw new ORPCError('NOT_FOUND', { message: 'User not found' });
        if (result === 'already_organizer')
          throw new ORPCError('BAD_REQUEST', {
            message: 'User is already an organizer',
          });
      });
  }

  @Implement(contract.events.organizers.removeOrganizer)
  async removeOrganizer() {
    return implement(contract.events.organizers.removeOrganizer)
      .use(protectedRoute)
      .handler(async ({ context, input }) => {
        const result = await this.organizersService.removeOrganizer(
          input.eventId,
          input.userId,
          context.session!.user.id,
        );
        if (result === 'event_not_found') throw new ORPCError('NOT_FOUND');
        if (result === 'forbidden') throw new ORPCError('FORBIDDEN');
        if (result === 'cannot_remove_owner')
          throw new ORPCError('FORBIDDEN', {
            message: 'Cannot remove event owner',
          });
        if (result === 'not_found') throw new ORPCError('NOT_FOUND');
      });
  }
}
