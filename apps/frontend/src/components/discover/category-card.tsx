"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import type { EventCategory } from "@/types/events";

const CATEGORY_META: Record<
  EventCategory,
  { label: string; icon: string; bg: string }
> = {
  TECH: {
    label: "Tech",
    icon: "⚡",
    bg: "bg-amber-100 dark:bg-amber-900/30",
  },
  SCIENCE: {
    label: "Science",
    icon: "🔬",
    bg: "bg-sky-100 dark:bg-sky-900/30",
  },
  MATH: {
    label: "Math",
    icon: "∑",
    bg: "bg-indigo-100 dark:bg-indigo-900/30",
  },
  BIOLOGY: {
    label: "Biology",
    icon: "🧬",
    bg: "bg-emerald-100 dark:bg-emerald-900/30",
  },
  SPORTS: {
    label: "Sports",
    icon: "⚽",
    bg: "bg-violet-100 dark:bg-violet-900/30",
  },
  SOCIAL_SCIENCE: {
    label: "Social Science",
    icon: "📚",
    bg: "bg-rose-100 dark:bg-rose-900/30",
  },
  OTHER: {
    label: "Other",
    icon: "•",
    bg: "bg-zinc-100 dark:bg-zinc-800",
  },
};

export function CategoryCard({
  category,
  count,
}: {
  category: EventCategory;
  count: number;
}) {
  const meta = CATEGORY_META[category] ?? CATEGORY_META.OTHER;
  const displayCount =
    count >= 1000 ? `${(count / 1000).toFixed(1)}K` : String(count);

  return (
    <Link
      href={`/discover?category=${category}`}
      className={cn(
        "flex flex-col items-center gap-3 rounded-2xl border border-zinc-200/80 bg-white p-6",
        "transition-all hover:border-zinc-300 hover:shadow-md dark:border-white/10 dark:bg-zinc-900/50 dark:hover:border-white/20",
      )}
    >
      <div
        className={cn(
          "flex h-14 w-14 items-center justify-center rounded-full text-2xl",
          meta.bg,
        )}
      >
        {meta.icon}
      </div>
      <span className="font-semibold text-zinc-900 dark:text-white">
        {meta.label}
      </span>
      <span className="text-sm text-zinc-500 dark:text-zinc-400">
        {displayCount} Events
      </span>
    </Link>
  );
}
