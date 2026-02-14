"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { useCallback, useState, useEffect } from "react";
import { PathwayLogo } from "@/components/pathway-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { HeaderAuth } from "@/components/auth/header-auth";

export function DiscoverHeader({ initialTitle }: { initialTitle?: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const titleFromUrl = searchParams.get("title") ?? "";
  const [searchValue, setSearchValue] = useState(initialTitle ?? titleFromUrl);

  // Sync input with URL when URL changes (e.g. back/forward or category click)
  useEffect(() => {
    setSearchValue(titleFromUrl);
  }, [titleFromUrl]);

  const category = searchParams.get("category") ?? undefined;

  const applySearch = useCallback(() => {
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    const t = searchValue.trim();
    if (t) params.set("title", t);
    router.push(`/discover${params.toString() ? `?${params.toString()}` : ""}`);
  }, [router, searchValue, category]);

  return (
    <header className="sticky top-0 z-20 border-b border-zinc-200/80 bg-white/80 backdrop-blur-md dark:border-white/10 dark:bg-zinc-950/80">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-8 py-3 sm:px-12 md:px-16 lg:px-20 xl:px-24">
        <PathwayLogo size="sm" />

        <div className="hidden flex-1 max-w-md justify-center px-4 md:flex">
          <form
            className="flex w-full items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50/80 dark:border-white/10 dark:bg-white/5"
            onSubmit={(e) => {
              e.preventDefault();
              applySearch();
            }}
          >
            <Search className="h-4 w-4 shrink-0 text-zinc-500 dark:text-zinc-400 ml-4" />
            <input
              type="search"
              placeholder="Find events, workshops…"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onBlur={applySearch}
              className="w-full bg-transparent py-2.5 pr-4 text-sm text-zinc-800 placeholder:text-zinc-500 dark:text-zinc-200 dark:placeholder:text-zinc-400 focus:outline-none"
              aria-label="Search events"
            />
          </form>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <HeaderAuth />
        </div>
      </div>
    </header>
  );
}
