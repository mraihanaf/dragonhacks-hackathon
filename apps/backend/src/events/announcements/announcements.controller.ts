import { Controller } from '@nestjs/common';
import { Implement, implement } from '@orpc/nest';
import { contract } from 'src/contract';
import { ORPCError } from '@orpc/server';

@Controller('')
export class AnnouncementsController {
  @Implement(contract.events.announcements.create)
  async create() {
    return implement(contract.events.announcements.create).handler(async () => {
      throw new ORPCError('BAD_REQUEST', { message: 'Announcements not implemented yet' });
    });
  }
}
