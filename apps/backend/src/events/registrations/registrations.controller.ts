import { Controller } from '@nestjs/common';
import { Implement, implement } from '@orpc/nest';
import { contract } from 'src/contract';
import { protectedRoute } from 'src/common/middleware/protectedRoute';
import { RegistrationsService } from './registrations.service';

@Controller('')
export class RegistrationsController {
  constructor(private readonly registrationsService: RegistrationsService) {}

  @Implement(contract.events.registrations.register)
  async register() {
    return implement(contract.events.registrations.register)
      .use(protectedRoute)
      .handler(async ({ context, input }) => {
        return this.registrationsService.register(
          input.eventId,
          context.session!.user.id,
        );
      });
  }

  @Implement(contract.events.registrations.unregister)
  async unregister() {
    return implement(contract.events.registrations.unregister)
      .use(protectedRoute)
      .handler(async ({ context, input }) => {
        await this.registrationsService.unregister(
          input.eventId,
          context.session!.user.id,
        );
      });
  }

  @Implement(contract.events.registrations.registerAttandance)
  async registerAttandance() {
    return implement(contract.events.registrations.registerAttandance)
      .use(protectedRoute)
      .handler(async ({ context, input }) => {
        await this.registrationsService.registerAttendance(
          input.eventId,
          input.registrationId,
          context.session!.user.id,
        );
      });
  }

  @Implement(contract.events.registrations.unregisterAttandance)
  async unregisterAttandance() {
    return implement(contract.events.registrations.unregisterAttandance)
      .use(protectedRoute)
      .handler(async ({ context, input }) => {
        await this.registrationsService.unregisterAttendance(
          input.eventId,
          input.registrationId,
          context.session!.user.id,
        );
      });
  }

  @Implement(contract.events.registrations.approveRegistration)
  async approveRegistration() {
    return implement(contract.events.registrations.approveRegistration)
      .use(protectedRoute)
      .handler(async ({ context, input }) => {
        await this.registrationsService.approveRegistration(
          input.eventId,
          input.registrationId,
          context.session!.user.id,
        );
      });
  }

  @Implement(contract.events.registrations.rejectRegistration)
  async rejectRegistration() {
    return implement(contract.events.registrations.rejectRegistration)
      .use(protectedRoute)
      .handler(async ({ context, input }) => {
        await this.registrationsService.rejectRegistration(
          input.eventId,
          input.registrationId,
          context.session!.user.id,
        );
      });
  }

  @Implement(contract.events.registrations.getAllRegistrationsByEventId)
  async getAllRegistrationsByEventId() {
    return implement(contract.events.registrations.getAllRegistrationsByEventId)
      .use(protectedRoute)
      .handler(async ({ context, input }) => {
        return this.registrationsService.getAllRegistrationsByEventId(
          input.eventId,
          context.session!.user.id,
          input.cursor,
          input.limit,
        );
      });
  }
}
