"use client";

import Link from "next/link";
import { Calendar, MapPin, Users, Monitor, Building2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatEventDate } from "@/lib/date";
import type { EventItem } from "@/types/events";

const TYPE_STYLES: Record<string, string> = {
  SEMINAR:
    "bg-violet-100 text-violet-700 dark:bg-violet-900/50 dark:text-violet-300",
  WORKSHOP:
    "bg-teal-100 text-teal-700 dark:bg-teal-900/50 dark:text-teal-300",
  COMPETITION:
    "bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300",
  BOOTCAMP:
    "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300",
};

export function EventCard({ event }: { event: EventItem }) {
  const going = event.peopleRegistered?.length ?? 0;
  const typeStyle =
    TYPE_STYLES[event.type] ??
    "bg-zinc-100 text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200";
  const isOnline = event.locationType === "ONLINE";

  return (
    <Link
      href={`/events/${event.id}`}
      className={cn(
        "group flex gap-4 rounded-2xl border border-zinc-200/80 bg-white p-4",
        "shadow-sm transition-all hover:border-zinc-300 hover:shadow-md dark:border-white/10 dark:bg-zinc-900/50 dark:hover:border-white/20"
      )}
    >
      {/* Thumb */}
      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-zinc-100 to-zinc-200 dark:from-zinc-800 dark:to-zinc-700">
        {event.bannerUrl ? (
          <img
            src={event.bannerUrl}
            alt=""
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-2xl font-bold text-zinc-500 dark:text-zinc-400">
            {event.name.slice(0, 2).toUpperCase()}
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        {/* Event type + Location type — one row, clear labels */}
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "inline-flex rounded-full px-2.5 py-1 text-xs font-medium",
              typeStyle
            )}
          >
            {event.type}
          </span>
          <span className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
            {isOnline ? (
              <>
                <Monitor className="h-3.5 w-3.5 shrink-0" />
                <span>Online</span>
              </>
            ) : (
              <>
                <Building2 className="h-3.5 w-3.5 shrink-0" />
                <span>In person</span>
              </>
            )}
          </span>
        </div>

        <p className="mb-0.5 flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
          <Calendar className="h-3.5 w-3.5 shrink-0" />
          {formatEventDate(event.startAt)}
        </p>
        <h3 className="mb-1 font-semibold leading-tight text-zinc-900 dark:text-white line-clamp-1">
          {event.name}
        </h3>
        <p className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 line-clamp-1">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          {event.locationUrl || event.description || "—"}
        </p>
        {going > 0 && (
          <p className="mt-1.5 flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
            <Users className="h-3.5 w-3.5" />
            {going} going
          </p>
        )}
      </div>
    </Link>
  );
}
