import Link from "next/link";
import { Sparkles } from "lucide-react";
import { DiscoverEvents } from "@/components/discover/discover-events";
import { DiscoverHeader } from "@/components/discover/discover-header";
import { EVENT_CATEGORIES, type EventCategory } from "@/types/events";

export default async function DiscoverPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; title?: string }>;
}) {
  const params = await searchParams;
  const category =
    params.category &&
    EVENT_CATEGORIES.includes(params.category as EventCategory)
      ? (params.category as EventCategory)
      : undefined;
  const title = params.title?.trim() || undefined;

  return (
    <div className="min-h-screen bg-[#fdfdfd] text-zinc-800 transition-colors duration-300 dark:bg-[#0a0a0a] dark:text-zinc-200">
      {/* Subtle background */}
      <div className="pointer-events-none fixed inset-0 z-0 opacity-60 dark:opacity-40">
        <div className="absolute inset-0 bg-gradient-to-b from-violet-50/50 via-transparent to-transparent dark:from-violet-950/20" />
      </div>

      <DiscoverHeader initialTitle={title} />

      <main className="relative z-10 mx-auto max-w-6xl px-8 py-8 sm:px-12 md:px-16 lg:px-20 xl:px-24">
        {/* Hero */}
        <section className="mb-12">
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-zinc-500 dark:text-zinc-400">
            <Sparkles className="h-4 w-4" />
            pathway
          </div>
          <h1 className="mb-3 text-3xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-4xl">
            Discover Events
          </h1>
          <p className="max-w-2xl text-base text-zinc-500 dark:text-zinc-400">
            Explore popular events and competitions, browse by category, or
            check out community workshops happening this week.
          </p>
        </section>

        <DiscoverEvents category={category} title={title} />
      </main>

      <footer className="mt-16 border-t border-zinc-200 py-6 dark:border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-8 sm:flex-row sm:px-12 md:px-16 lg:px-20 xl:px-24">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            © 2026 Dragonhacks Hackathon
          </p>
          <div className="flex gap-6 text-xs text-zinc-500 dark:text-zinc-400">
            <Link
              href="#"
              className="hover:text-zinc-900 dark:hover:text-zinc-200"
            >
              Privacy
            </Link>
            <Link
              href="#"
              className="hover:text-zinc-900 dark:hover:text-zinc-200"
            >
              Terms
            </Link>
            <Link
              href="#"
              className="hover:text-zinc-900 dark:hover:text-zinc-200"
            >
              Support
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
