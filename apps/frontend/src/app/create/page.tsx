import Link from "next/link";
import { PathwayLogo } from "@/components/pathway-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { CreateEventForm } from "./create-event-form";

export const metadata = {
  title: "Create Event — Pathway",
  description: "Create a new event on Pathway",
};

export default function CreateEventPage() {
  return (
    <div className="min-h-screen bg-[#fdfdfd] text-zinc-800 transition-colors duration-300 dark:bg-[#0a0a0a] dark:text-zinc-200">
      <header className="sticky top-0 z-10 border-b border-zinc-200/80 bg-[#fdfdfd]/90 backdrop-blur-md dark:border-white/10 dark:bg-[#0a0a0a]/90">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <PathwayLogo showIcon={false} />
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              href="/discover"
              className="text-sm font-medium text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
            >
              ← Discover
            </Link>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-8">
        <CreateEventForm />
      </main>
    </div>
  );
}
