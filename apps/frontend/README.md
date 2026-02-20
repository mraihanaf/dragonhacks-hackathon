# Frontend Application

This is the web application for the DragonHacks project, built with [Next.js](https://nextjs.org/).

## 🚀 Features

- **Modern UI:** Built with [Tailwind CSS 4](https://tailwindcss.com/) and [Radix UI](https://www.radix-ui.com/).
- **Type-safe API:** Integrated with the backend using [oRPC](https://orpc.org/) and [TanStack Query](https://tanstack.com/query/latest).
- **Authentication:** Client-side integration with [Better Auth](https://www.better-auth.com/).
- **Event Management:** User interface for event discovery and registration.
- **QR Code Scanning:** Integrated with [html5-qrcode](https://github.com/mebjas/html5-qrcode) for event check-ins.
- **QR Code Generation:** Uses [qrcode.react](https://github.com/zpao/qrcode.react) for generating registration codes.

## 🛠 Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Styling:** Tailwind CSS 4
- **State Management:** [TanStack Query](https://tanstack.com/query/latest)
- **API Client:** [oRPC](https://orpc.org/)
- **Components:** Radix UI & Lucide React

## 🚦 Getting Started

### Prerequisites

- Node.js (>= 18)
- pnpm

### Setup

1. Install dependencies (if not done at the root):
   ```bash
   pnpm install
   ```
2. Configure environment variables:
   Create a `.env.local` file and set:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:3000
   ```

### Running the App

```bash
# development
$ pnpm run dev

# build for production
$ pnpm run build

# start production server
$ pnpm run start
```

## 📜 Scripts

- `pnpm run dev`: Start development server.
- `pnpm run build`: Build for production.
- `pnpm run start`: Start production server.
- `pnpm run lint`: Run ESLint.
