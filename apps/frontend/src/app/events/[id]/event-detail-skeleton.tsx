"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { Skeleton } from "@/components/ui/skeleton";

export function EventDetailSkeleton() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/discover" aria-label="Back">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div className="flex items-center gap-2">
            <Skeleton className="h-9 w-9" />
            <Skeleton className="h-9 w-20" />
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,340px)_1fr]">
          <aside className="flex flex-col gap-6">
            <div className="overflow-hidden rounded-xl border border-border bg-muted/30">
              <Skeleton className="aspect-[4/3] w-full rounded-none" />
            </div>
            <section className="space-y-2">
              <Skeleton className="h-3 w-20" />
              <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-3">
                <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
                <Skeleton className="h-4 w-28" />
              </div>
            </section>
            <section className="space-y-2">
              <Skeleton className="h-3 w-16" />
              <div className="flex -space-x-2">
                {[1, 2, 3].map((i) => (
                  <Skeleton
                    key={i}
                    className="h-9 w-9 shrink-0 rounded-full border-2 border-background"
                  />
                ))}
              </div>
              <Skeleton className="h-4 w-40" />
            </section>
            <div className="flex flex-col gap-1">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-20" />
            </div>
            <Skeleton className="h-8 w-24 rounded-full" />
          </aside>

          <div className="min-w-0 space-y-6">
            <Skeleton className="h-8 w-32 rounded-full" />
            <Skeleton className="h-9 w-3/4 max-w-md sm:h-10" />
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-6">
              <div className="flex gap-4">
                <Skeleton className="h-14 w-20 rounded-lg" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-3.5 w-36" />
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Skeleton className="h-5 w-5 shrink-0" />
              <div className="space-y-1">
                <Skeleton className="h-4 w-56" />
                <Skeleton className="h-3.5 w-28" />
              </div>
            </div>
            <div className="rounded-lg border border-border p-4 space-y-4">
              <Skeleton className="h-4 w-28" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-11/12" />
                <Skeleton className="h-10 w-full" />
              </div>
            </div>
            <section className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3 max-w-sm" />
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
