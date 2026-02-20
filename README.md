# DragonHacks Hackathon Project

Welcome to the DragonHacks project! This is a monorepo containing a full-stack event management system with a WhatsApp bot integration.

## 🚀 Project Overview

This project is built using a monorepo structure managed by [Turborepo](https://turbo.build/). It includes a web frontend, a backend API, and a WhatsApp bot for real-time notifications and interactions.

## 🛠 Tech Stack

- **Monorepo Manager:** [Turborepo](https://turbo.build/)
- **Package Manager:** [pnpm](https://pnpm.io/)
- **Frontend:** Next.js 16, Tailwind CSS 4, Radix UI, TanStack Query, oRPC
- **Backend:** NestJS, Prisma (SQLite), Better Auth, BullMQ, oRPC
- **WhatsApp Bot:** NestJS, Baileys, BullMQ
- **Infrastructure:** Redis (for BullMQ), MinIO (S3-compatible storage)

## 📂 Project Structure

- `apps/frontend`: The web application built with Next.js.
- `apps/backend`: The core API service built with NestJS and Prisma.
- `apps/whatsapp-bot`: A specialized service for WhatsApp integration.

## 🚦 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (>= 18)
- [pnpm](https://pnpm.io/)
- [Docker](https://www.docker.com/) (for running Redis and MinIO)

### Installation

1. Clone the repository.
2. Install dependencies:
   ```bash
   pnpm install
   ```

### Running the Project

1. Start the external services using Docker Compose:
   ```bash
   docker compose up -d
   ```
2. Initialize the backend database:
   ```bash
   cd apps/backend
   pnpm exec prisma db push
   pnpm exec prisma db seed
   cd ../..
   ```
3. Run all applications in development mode:
   ```bash
   pnpm dev
   ```

## 📜 Available Scripts

- `pnpm build`: Build all applications.
- `pnpm dev`: Run all applications in development mode.
- `pnpm lint`: Lint all packages.
- `pnpm format`: Format the entire codebase using Prettier.
- `pnpm check-types`: Run type checking across the monorepo.
