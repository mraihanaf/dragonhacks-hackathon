import { oc } from '@orpc/contract';
import {
  addOrganizerInputSchema,
  removeOrganizerInputSchema,
} from './organizers.schema';

const addOrganizer = oc
  .route({
    path: '/events/{eventId}/organizers',
    method: 'POST',
    tags: ['Organizers'],
  })
  .input(addOrganizerInputSchema);

const removeOrganizer = oc
  .route({
    path: '/events/{eventId}/organizers/{userId}',
    method: 'DELETE',
    tags: ['Organizers'],
  })
  .input(removeOrganizerInputSchema);

export const organizersContract = {
  addOrganizer,
  removeOrganizer,
};
