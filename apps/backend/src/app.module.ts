import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { ConfigModule } from '@nestjs/config';
import { EmailModule } from './email/email.module';
import { WhatsappModule } from './whatsapp/whatsapp.module';
import { NotificationModule } from './notification/notification.module';
import { EventsModule } from './events/events.module';
import { StorageModule } from './storage/storage.module';
import { ReferenceModule } from './reference/reference.module';
import { auth } from './auth/auth';
import { onError, ORPCModule } from '@orpc/nest';
import { REQUEST } from '@nestjs/core';
import { ZodToJsonSchemaConverter } from '@orpc/zod/zod4';
import { SmartCoercionPlugin } from '@orpc/json-schema';
import { ReferenceController } from './reference/reference.controller';
import { AuthController } from './auth/auth.controller';
import { AuthService } from './auth/auth.service';
import { ReferenceService } from './reference/reference.service';
import { UsersModule } from './users/users.module';
import { BullModule } from '@nestjs/bullmq';

declare module '@orpc/nest' {
  /**
   * Extend oRPC global context to make it type-safe inside your handlers/middlewares
   */
  interface ORPCGlobalContext {
    request: Request;
    session?: Awaited<ReturnType<typeof auth.api.getSession>>;
  }
}
@Module({
  imports: [
    PrismaModule,
    AuthModule,
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    ...(process.env.NODE_ENV === 'development' ? [ReferenceModule] : []),

    ORPCModule.forRootAsync({
      useFactory: (request: Request) => ({
        interceptors: [
          onError((error) => {
            console.error(error);
          }),
        ],
        context: {
          request,
        },
        eventIteratorKeepAliveInterval: 5000,
        customJsonSerializers: [],
        plugins: [
          new SmartCoercionPlugin({
            schemaConverters: [new ZodToJsonSchemaConverter()],
          }),
        ],
      }),
      inject: [REQUEST],
    }),

    BullModule.forRootAsync({
      useFactory: () => ({
        connection: {
          host: process.env.REDIS_HOST,
          port: parseInt(process.env.REDIS_PORT!),
        },
      }),
    }),

    EmailModule,
    WhatsappModule,
    NotificationModule,
    EventsModule,
    StorageModule,
    ReferenceModule,
    UsersModule,
  ],
  controllers: [
    AuthController,
    ...(process.env.NODE_ENV === 'development' ? [ReferenceController] : []),
  ],
  providers: [AuthService, ReferenceService],
})
export class AppModule {}
