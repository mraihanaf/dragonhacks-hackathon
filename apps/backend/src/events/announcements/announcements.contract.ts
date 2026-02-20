import { oc } from '@orpc/contract';
import {
  createAnnouncementInputSchema,
  getByEventIdInputSchema,
  getByEventIdOutputSchema,
} from './announcement.schema';

const create = oc
  .route({
    path: '/events/{eventId}/announcements',
    method: 'POST',
    tags: ['Announcements'],
  })
  .input(createAnnouncementInputSchema);

const getByEventId = oc
  .route({
    path: '/events/{eventId}/announcements',
    method: 'GET',
    tags: ['Announcements'],
  })
  .input(getByEventIdInputSchema)
  .output(getByEventIdOutputSchema);

export const announcementsContract = {
  create,
  getByEventId,
};
