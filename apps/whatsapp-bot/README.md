# WhatsApp Bot

This is the WhatsApp bot service for the DragonHacks project, built with [NestJS](https://nestjs.com/).

## 🚀 Features

- **WhatsApp Integration:** Uses [Baileys](https://github.com/WhiskeySockets/Baileys) for connecting to the WhatsApp Web API.
- **Asynchronous Processing:** Integrated with [BullMQ](https://docs.bullmq.io/) to handle message queues and background tasks.
- **Real-time Notifications:** Sends event updates and announcements directly to users' WhatsApp.
- **Logging:** Uses [Pino](https://getpino.io/) for high-performance logging.

## 🛠 Tech Stack

- **Framework:** [NestJS](https://nestjs.com/)
- **WhatsApp Library:** [Baileys](https://github.com/WhiskeySockets/Baileys)
- **Queue:** [BullMQ](https://docs.bullmq.io/) & Redis
- **Logger:** [Pino](https://getpino.io/)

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
2. Configure your `.env` file (Redis host and port).
3. Install dependencies (if not done at the root):
   ```bash
   pnpm install
   ```

### Running the Bot

```bash
# development
$ pnpm run start

# watch mode
$ pnpm run start:dev

# production mode
$ pnpm run start:prod
```

Upon starting, the bot may generate a QR code in the terminal. Scan this code with your WhatsApp app to authenticate.

## 📜 Scripts

- `pnpm run build`: Build the application.
- `pnpm run start`: Start the application.
- `pnpm run start:dev`: Start in development mode with hot-reload.
- `pnpm run test`: Run unit tests.
