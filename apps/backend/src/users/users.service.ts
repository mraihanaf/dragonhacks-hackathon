import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class UsersService {
    constructor(private readonly prismaService: PrismaService) {}

    async getById(id: string) {
        return this.prismaService.user.findUnique({
            where: { id },
            select: {
                id: true,
                name: true,
                image: true,
                createdAt: true,
            },
        })
    }
}
