import { BetterAuthOptions } from 'better-auth';
import { admin, phoneNumber } from 'better-auth/plugins';
import { openAPI } from 'better-auth/plugins';

type AuthBaseOverrides = {
  phoneNumber?: Parameters<typeof phoneNumber>[0];
};

export function createAuthBaseConfig(overrides?: AuthBaseOverrides) {
  return {
    database: {
      provider: 'sqlite',
    },
    baseURL: process.env.BETTER_AUTH_URL,
    secret: process.env.BETTER_AUTH_SECRET,
    basePath: '/auth',

    user: {
      additionalFields: {
        birthday: {
          type: 'date',
        },
      },
    },

    emailAndPassword: {
      enabled: true,
    },

    plugins: [
      phoneNumber(overrides?.phoneNumber),
      ...(process.env.NODE_ENV === 'development' ? [openAPI()] : []),
    ],
  } satisfies BetterAuthOptions;
}
