import { oc } from '@orpc/contract';
import {
  createInputSchema,
  deleteByIdInputSchema,
  getAllInputSchema,
  getAllOutputSchema,
  getBannerUploadUrlOutputSchema,
  getByIdInputSchema,
  getByIdOutputSchema,
  updateByIdInputSchema,
} from './events.schema';
import { registrationsContract } from './registrations/registrations.contract';
import { organizersContract } from './organizers/organizers.contract';
import { announcementsContract } from './announcements/announcements.contract';
import z from 'zod';

const getById = oc
  .route({
    path: '/events/{id}',
    method: 'GET',
    tags: ['Events'],
  })
  .input(getByIdInputSchema)
  .output(getByIdOutputSchema);

const getAll = oc
  .route({
    path: '/events',
    method: 'GET',
    tags: ['Events'],
  })
  .input(getAllInputSchema)
  .output(getAllOutputSchema);

const create = oc
  .route({
    path: '/events',
    method: 'POST',
    tags: ['Events'],
  })
  .input(createInputSchema);

const deleteById = oc
  .route({
    path: '/events',
    method: 'DELETE',
    tags: ['Events'],
  })
  .input(deleteByIdInputSchema);

const updateById = oc
  .route({
    path: '/events/{id}',
    method: 'PUT',
    tags: ['Events'],
  })
  .input(updateByIdInputSchema);

const getBannerUploadUrl = oc
  .route({
    path: '/events/banner-upload-url',
    method: 'POST',
    tags: ['Events'],
  })
  .input(z.object({}))
  .output(getBannerUploadUrlOutputSchema);

export const eventsContract = {
  getById,
  getAll,
  create,
  updateById,
  deleteById,
  getBannerUploadUrl,
  registrations: registrationsContract,
  organizers: organizersContract,
  announcements: announcementsContract,
};
