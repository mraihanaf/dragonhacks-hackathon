import { Module } from '@nestjs/common';
import { PrismaModule } from 'src/prisma/prisma.module';
import { OrganizersController } from './organizers.controller';
import { OrganizersService } from './organizers.service';

@Module({
  imports: [PrismaModule],
  providers: [OrganizersService],
  controllers: [OrganizersController],
})
export class OrganizersModule {}
