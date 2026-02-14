import Link from "next/link";
import { Sparkles, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { PathwayLogo } from "@/components/pathway-logo";
import { HeaderAuth } from "@/components/auth/header-auth";

export default function Home() {
  return (
    <div className="relative flex h-screen flex-col overflow-hidden bg-[#fdfdfd] text-zinc-800 transition-colors duration-300 dark:bg-[#0a0a0a] dark:text-zinc-200">
      <div className="animate-mesh-gradient-light pointer-events-none absolute inset-0 z-0 opacity-80 dark:hidden" />
      <div className="animate-mesh-gradient-dark pointer-events-none absolute inset-0 z-0 hidden opacity-80 dark:block" />

    

      <header className="z-20 shrink-0 mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-4">
        <PathwayLogo />
        <div className="flex items-center gap-3 md:gap-8">
          <HeaderAuth signInVariant="secondary" />
          <ThemeToggle />
          <Button variant="ghost" size="icon" className="md:hidden">
            <span className="sr-only">Menu</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="4" x2="20" y1="12" y2="12" />
              <line x1="4" x2="20" y1="6" y2="6" />
              <line x1="4" x2="20" y1="18" y2="18" />
            </svg>
          </Button>
        </div>
      </header>

      <main className="relative z-10 flex min-h-0 flex-1 flex-col justify-center px-6">
        <div className="mx-auto w-full max-w-3xl">
          <div className="mb-2 flex items-center gap-2 text-base font-medium text-zinc-500 dark:text-zinc-400 md:mb-3 md:text-lg">
            pathway <Sparkles className="h-3.5 w-3.5 md:h-4 md:w-4" />
          </div>
          <h1 className="mb-4 text-4xl font-bold leading-[1.1] tracking-tight text-zinc-900 dark:text-white md:mb-5 md:text-5xl lg:text-6xl">
            Fuel your academic <br />
            <span className="text-gradient">journey.</span>
          </h1>
          <p className="mb-6 max-w-2xl text-base font-light leading-relaxed text-zinc-500 dark:text-zinc-400 md:mb-7 md:text-lg lg:text-xl">
            Discover workshops, hackathons, and networking events tailored for
            students. Build your portfolio and meet your future co-founders
            today.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
            <Button
              size="lg"
              className="rounded-xl px-6 py-3 text-base font-medium shadow-lg shadow-zinc-200/50 dark:shadow-none md:px-8 md:py-3.5 md:text-lg"
              asChild
            >
              <Link href="/discover">Discover Events</Link>
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="rounded-xl border-transparent px-6 py-3 text-base font-medium text-zinc-500 hover:border-zinc-200 hover:text-zinc-900 dark:text-zinc-400 dark:hover:border-white/10 dark:hover:text-white md:px-8 md:py-3.5 md:text-lg"
              asChild
            >
              <Link href="/create">
                <Calendar className="h-4 w-4 md:h-5 md:w-5" />
                Create your first event
              </Link>
            </Button>
          </div>
        </div>
      </main>

      <footer className="shrink-0 border-t border-zinc-100 py-4 dark:border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 md:flex-row">    
          <p className="text-xs text-zinc-500 opacity-50 dark:text-zinc-400">
            © 2026 Dragonhacks Hackathon
          </p>
        </div>
      </footer>
    </div>
  );
}
