import { oc } from '@orpc/contract';
import { getByIdInputSchema, userSchema } from './users.schema';

const getById = oc
  .route({
    path: '/users/{id}',
    method: 'GET',
    tags: ['Users'],
  })
  .input(getByIdInputSchema)
  .output(userSchema);

const getMe = oc
  .route({
    path: '/users/me',
    method: 'GET',
    tags: ['Users'],
  })
  .output(userSchema);

export const usersContract = {
  getById,
  getMe,
};
