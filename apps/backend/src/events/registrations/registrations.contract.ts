import { oc } from '@orpc/contract';
import {
  eventIdInputSchema,
  eventIdRegistrationIdInputSchema,
  getAllRegistrationsByEventIdInputSchema,
  getAllRegistrationsByEventIdOutputSchema,
  registerOutputSchema,
} from './registrations.schema';

const register = oc
  .route({
    path: '/events/{eventId}/registrations',
    method: 'POST',
    tags: ['Registrations'],
  })
  .input(eventIdInputSchema)
  .output(registerOutputSchema);

const unregister = oc
  .route({
    path: '/events/{eventId}/registrations',
    method: 'DELETE',
    tags: ['Registrations'],
  })
  .input(eventIdInputSchema);

const registerAttandance = oc
  .route({
    path: '/events/{eventId}/registrations/{registrationId}/attandance',
    method: 'POST',
    tags: ['Registrations'],
  })
  .input(eventIdRegistrationIdInputSchema);

const approveRegistration = oc
  .route({
    path: '/events/{eventId}/registrations/{registrationId}/approve',
    method: 'POST',
    tags: ['Registrations'],
  })
  .input(eventIdRegistrationIdInputSchema);

const rejectRegistration = oc
  .route({
    path: '/events/{eventId}/registrations/{registrationId}/reject',
    method: 'POST',
    tags: ['Registrations'],
  })
  .input(eventIdRegistrationIdInputSchema);

const unregisterAttandance = oc
  .route({
    path: '/events/{eventId}/registrations/{registrationId}/attandance',
    method: 'DELETE',
    tags: ['Registrations'],
  })
  .input(eventIdRegistrationIdInputSchema);

const getAllRegistrationsByEventId = oc
  .route({
    path: '/events/{eventId}/registrations',
    method: 'GET',
    tags: ['Registrations'],
  })
  .input(getAllRegistrationsByEventIdInputSchema)
  .output(getAllRegistrationsByEventIdOutputSchema);

export const registrationsContract = {
  register,
  unregister,
  registerAttandance,
  unregisterAttandance,
  approveRegistration,
  rejectRegistration,
  getAllRegistrationsByEventId,
};
