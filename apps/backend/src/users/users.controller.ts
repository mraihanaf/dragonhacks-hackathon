import { Controller } from '@nestjs/common';
import { UsersService } from './users.service';
import { Implement, implement } from '@orpc/nest';
import { contract } from 'src/contract';
import { ORPCError } from '@orpc/server';
import { protectedRoute } from 'src/common/middleware/protectedRoute';

@Controller('')
export class UsersController {
    constructor(private readonly usersService: UsersService) {}

    @Implement(contract.users.getById)
    async getById() {
        return implement(contract.users.getById).handler(async ({ input }) => {
            const user = await this.usersService.getById(input.id)
            if (!user) {
                throw new ORPCError('NOT_FOUND')
            }
            return user
        })
    }

    @Implement(contract.users.getMe)
    async getMe() {
        return implement(contract.users.getMe)
            .use(protectedRoute)
            .handler(async ({ context,  }) => {
                const user = await this.usersService.getById(context.session!.user.id)
                if (!user) {
                    throw new ORPCError('NOT_FOUND')
                }
                return user
            })
    }
}
