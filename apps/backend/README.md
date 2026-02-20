# Backend API

This is the backend service for the DragonHacks project, built with [NestJS](https://nestjs.com/).

## 🚀 Features

- **Authentication:** Powered by [Better Auth](https://www.better-auth.com/).
- **Database:** [Prisma](https://www.prisma.io/) ORM with SQLite (using `@prisma/adapter-better-sqlite3`).
- **Background Jobs:** [BullMQ](https://docs.bullmq.io/) for handling asynchronous tasks via Redis.
- **Communication:** [oRPC](https://orpc.org/) for type-safe API contracts between frontend and backend.
- **Storage:** AWS SDK integration for S3-compatible storage (MinIO in development).
- **Email:** SES integration for sending notifications.

## 🛠 Tech Stack

- **Framework:** [NestJS](https://nestjs.com/)
- **ORM:** [Prisma](https://www.prisma.io/)
- **Auth:** [Better Auth](https://www.better-auth.com/)
- **Queue:** [BullMQ](https://docs.bullmq.io/) & Redis
- **API:** [oRPC](https://orpc.org/) & [Zod](https://zod.dev/)

## 🚦 Getting Started

### Prerequisites

- Node.js (>= 18)
- pnpm
- Redis (running via Docker)

### Setup

1. Copy the environment variables example:
   ```bash
   cp .env.example .env
   ```
2. Configure your `.env` file as needed.
3. Install dependencies (if not done at the root):
   ```bash
   pnpm install
   ```
4. Push the Prisma schema to your database:
   ```bash
   pnpm exec prisma db push
   ```
5. (Optional) Seed the database:
   ```bash
   pnpm run db:seed
   ```

### Running the App

```bash
# development
$ pnpm run start

# watch mode
$ pnpm run start:dev

# production mode
$ pnpm run start:prod
```

## 📜 Scripts

- `pnpm run build`: Build the application.
- `pnpm run start`: Start the application.
- `pnpm run start:dev`: Start in development mode with hot-reload.
- `pnpm run test`: Run unit tests.
- `pnpm run db:seed`: Seed the database.
