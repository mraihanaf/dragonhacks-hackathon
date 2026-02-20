import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import type { Queue } from 'bullmq';
import { betterAuth, BetterAuthPlugin } from 'better-auth';
import { PrismaService } from 'src/prisma/prisma.service';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { createAuthBaseConfig } from './auth.base';
import type { PrismaConfig } from 'better-auth/adapters/prisma';
import { PhoneNumberOptions } from 'better-auth/plugins';
import { NotificationService } from 'src/notification/notification.service';

@Injectable()
export class AuthService implements OnModuleInit {
  private readonly logger = new Logger(AuthService.name);
  private readonly _instance: ReturnType<typeof betterAuth>;

  constructor(
    private readonly prismaService: PrismaService,
    @InjectQueue('whatsapp') private readonly whatsappQueue: Queue,
    private readonly notificationService: NotificationService,
  ) {
    const baseConfig: ReturnType<typeof createAuthBaseConfig> =
      createAuthBaseConfig({
        phoneNumber: {
          sendOTP: (params) => this.sendOtp(params),
          signUpOnVerification: {
            getTempEmail: (phoneNumber) => {
              return `${phoneNumber}@rotom.com`;
            },
          },
        },
      });

    this._instance = betterAuth({
      ...baseConfig,

      database: prismaAdapter(
        this.prismaService,
        baseConfig.database as PrismaConfig,
      ),

      databaseHooks: {
        user: {
          create: {
            after: async (user) => {
              this.sendWelcomeNotification(user.id, user.name).catch((err) =>
                this.logger.error('Failed to send welcome notification', err),
              );
            },
          },
        },
      },
    });
  }

  get instance() {
    return this._instance;
  }

  get api() {
    return this._instance.api;
  }

  onModuleInit() {
    this.logger.log('Auth Service Started');
    this.logger.log(
      `Plugins loaded: ${this._instance.options.plugins?.map((p: BetterAuthPlugin) => p.id).join(', ')}`,
    );
  }

  async sendOtp({
    phoneNumber,
    code,
  }: Parameters<PhoneNumberOptions['sendOTP']>[0]): Promise<void> {
    await this.whatsappQueue.add('send-otp', {
      phoneNumber,
      code,
    });
    this.logger.debug(`OTP job queued for ${phoneNumber}`);
  }

  private async sendWelcomeNotification(
    userId: string,
    name: string,
  ): Promise<void> {
    const displayName = name || 'there';
    await this.notificationService.notifyUser(userId, {
      subject: 'Welcome to Pathway!',
      body: [
        `Hi ${displayName},`,
        '',
        "Welcome to Pathway! We're excited to have you on board.",
        '',
        'Discover workshops, hackathons, and networking events tailored for students.',
        'Build your portfolio and meet your future co-founders today.',
        '',
        '— The Pathway Team',
      ].join('\n'),
      whatsappText: [
        `Hi ${displayName}! Welcome to *Pathway*!`,
        '',
        'Discover workshops, hackathons, and events tailored for students.',
        'Start exploring now!',
      ].join('\n'),
    });
    this.logger.debug(`Welcome notification sent for user ${userId}`);
  }
}
