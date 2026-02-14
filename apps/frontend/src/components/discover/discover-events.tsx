"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { orpc } from "@/lib/orpc";
import { Button } from "@/components/ui/button";
import { EventCard } from "./event-card";
import { CategoryCard } from "./category-card";
import type { EventItem } from "@/types/events";
import type { EventCategory } from "@/types/events";
import { EVENT_CATEGORIES } from "@/types/events";

function toEventItem(item: {
  id: string;
  name: string;
  description?: string | null;
  startAt: Date | string;
  endAt: Date | string;
  bannerUrl?: string | null;
  locationUrl: string;
  locationType: string;
  requireApproval: boolean;
  capacity: number;
  visibility: string;
  category: string;
  type: string;
  peopleRegistered: { id: string; name: string; profilePictureUrl?: string | null }[];
  organizers: { id: string; name: string; profilePictureUrl?: string | null }[];
}): EventItem {
  return {
    ...item,
    startAt:
      typeof item.startAt === "string" ? item.startAt : item.startAt.toISOString(),
    endAt: typeof item.endAt === "string" ? item.endAt : item.endAt.toISOString(),
    locationType: item.locationType as EventItem["locationType"],
    category: item.category as EventItem["category"],
    type: item.type as EventItem["type"],
  };
}

export function DiscoverEvents({
  category,
  title,
}: {
  category?: EventCategory;
  title?: string;
}) {
  const listQuery = useQuery(
    orpc.events.getAll.queryOptions({
      input: {
        category,
        title: title || undefined,
        limit: 20,
      },
    })
  );

  const countsQuery = useQuery(
    orpc.events.getAll.queryOptions({
      input: { limit: 100 },
    })
  );

  const categoryCounts = EVENT_CATEGORIES.reduce<Record<EventCategory, number>>(
    (acc, cat) => {
      const items = countsQuery.data?.items ?? [];
      acc[cat] = items.filter((e) => e.category === cat).length;
      return acc;
    },
    {} as Record<EventCategory, number>
  );

  if (listQuery.isPending) {
    return (
      <>
        <section className="mb-14">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-zinc-900 dark:text-white">
                Popular Events
              </h2>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Upcoming events
              </p>
            </div>
          </div>
          <div className="rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/50 py-12 text-center dark:border-white/10 dark:bg-white/5">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Loading events…
            </p>
          </div>
        </section>
        <section>
          <h2 className="mb-6 text-xl font-semibold text-zinc-900 dark:text-white">
            Browse by Category
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
            {EVENT_CATEGORIES.slice(0, 6).map((cat) => (
              <CategoryCard
                key={cat}
                category={cat}
                count={categoryCounts[cat] ?? 0}
              />
            ))}
          </div>
        </section>
      </>
    );
  }

  if (listQuery.isError) {
    return (
      <>
        <section className="mb-14">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-zinc-900 dark:text-white">
                Popular Events
              </h2>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Upcoming events
              </p>
            </div>
          </div>
          <div className="rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/50 py-12 text-center dark:border-white/10 dark:bg-white/5">
            <p className="text-sm text-zinc-600 dark:text-zinc-300">
              Could not load events. Is the backend running?
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              {listQuery.error?.message ?? "Unknown error"}
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => listQuery.refetch()}
            >
              Retry
            </Button>
          </div>
        </section>
        <section>
          <h2 className="mb-6 text-xl font-semibold text-zinc-900 dark:text-white">
            Browse by Category
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
            {EVENT_CATEGORIES.slice(0, 6).map((cat) => (
              <CategoryCard
                key={cat}
                category={cat}
                count={categoryCounts[cat] ?? 0}
              />
            ))}
          </div>
        </section>
      </>
    );
  }

  const items = listQuery.data?.items ?? [];
  const eventItems: EventItem[] = items.map(toEventItem);

  return (
    <>
      <section className="mb-14">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-zinc-900 dark:text-white">
              Popular Events
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Upcoming events
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="text-zinc-600 dark:text-zinc-400"
            asChild
          >
            <Link href="/discover">View All</Link>
          </Button>
        </div>

        {eventItems.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/50 py-16 text-center dark:border-white/10 dark:bg-white/5">
            <p className="text-zinc-500 dark:text-zinc-400">
              No events yet. Check back soon or create your first event.
            </p>
            <Button className="mt-4" asChild>
              <Link href="/">Back to home</Link>
            </Button>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2">
            {eventItems.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-6 text-xl font-semibold text-zinc-900 dark:text-white">
          Browse by Category
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {EVENT_CATEGORIES.slice(0, 6).map((cat) => (
            <CategoryCard
              key={cat}
              category={cat}
              count={categoryCounts[cat] ?? 0}
            />
          ))}
        </div>
      </section>
    </>
  );
}
