"use client";

import Link from "next/link";
import {
  MapPin,
  ArrowLeft,
  ExternalLink,
  ChevronRight,
  UserCircle,
  Settings,
  Megaphone,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { CopyLinkButton } from "./copy-link-button";
import { OrganizerRegistrations } from "./organizer-registrations";
import type { EventDetail } from "@/types/events";
import type { EventPerson } from "@/types/events";

function toLabel(value: string) {
  return value
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

function formatLongDate(isoDate: string) {
  const d = new Date(isoDate);
  return d.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

function formatShortMonthDay(isoDate: string) {
  const d = new Date(isoDate);
  return d
    .toLocaleDateString("en-US", { month: "short", day: "numeric" })
    .toUpperCase();
}

function formatTimeRange(startAt: string, endAt: string) {
  const start = new Date(startAt).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  const end = new Date(endAt).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  return `${start} – ${end}`;
}

function getTimezoneShort() {
  try {
    const offset = -new Date().getTimezoneOffset();
    const h = Math.floor(Math.abs(offset) / 60);
    const m = Math.abs(offset) % 60;
    const sign = offset >= 0 ? "+" : "-";
    return `GMT${sign}${h}${m ? `:${String(m).padStart(2, "0")}` : ""}`;
  } catch {
    return "";
  }
}

type Props = {
  event: EventDetail;
  eventId: string;
  organizerName?: string;
  peopleRegistered: EventPerson[];
};

export function EventDetailOrganizerView({
  event,
  eventId,
  organizerName,
  peopleRegistered,
}: Props) {
  const goingCount = peopleRegistered.length;
  const displayAttendees = peopleRegistered.slice(0, 2);
  const othersCount = Math.max(0, goingCount - 2);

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
            <Button variant="outline" size="sm" asChild>
              <Link href={`/events/${eventId}/settings`} className="gap-1.5">
                <Settings className="h-4 w-4" />
                Settings
              </Link>
            </Button>
            <CopyLinkButton path={`/events/${eventId}`} />
            <Button variant="ghost" size="sm" asChild>
              <Link
                href={`/events/${eventId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5"
              >
                Event Page
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,340px)_1fr]">
          <aside className="flex flex-col gap-6">
            <div className="overflow-hidden rounded-xl border border-border bg-muted/30">
              <div className="aspect-[4/3] w-full overflow-hidden bg-muted">
                {event.bannerUrl ? (
                  <img
                    src={event.bannerUrl}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-4xl font-bold text-muted-foreground">
                    {event.name.slice(0, 2).toUpperCase()}
                  </div>
                )}
              </div>
            </div>
            {organizerName && (
              <section>
                <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Hosted By
                </h2>
                <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted">
                    <UserCircle className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <span className="font-medium">{organizerName}</span>
                </div>
              </section>
            )}
            {goingCount > 0 && (
              <section>
                <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {goingCount} Going
                </h2>
                <div className="flex -space-x-2">
                  {displayAttendees.slice(0, 4).map((p) => (
                    <div
                      key={p.id}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-background bg-muted text-xs font-medium text-muted-foreground"
                      title={p.name}
                    >
                      {p.name.slice(0, 1).toUpperCase()}
                    </div>
                  ))}
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  {displayAttendees.map((p) => p.name).join(", ")}
                  {othersCount > 0 && ` and ${othersCount} others`}
                </p>
              </section>
            )}
            <Button
              variant="secondary"
              size="sm"
              className="w-fit rounded-full font-normal"
            >
              # {toLabel(event.category)}
            </Button>
          </aside>

          <div className="min-w-0 space-y-6">
            <Button
              variant="outline"
              size="sm"
              className="h-auto rounded-full py-1.5 font-normal"
              asChild
            >
              <Link href="#" className="gap-1">
                Featured in {toLabel(event.category)}
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </Button>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {event.name}
            </h1>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-6">
              <div className="flex gap-4">
                <div className="flex flex-col items-center justify-center rounded-lg border border-border bg-muted/50 px-4 py-2 text-center">
                  <span className="text-xs font-semibold uppercase leading-tight text-muted-foreground">
                    {formatShortMonthDay(event.startAt)}
                  </span>
                </div>
                <div className="flex flex-col justify-center gap-0.5">
                  <p className="font-medium">
                    {formatLongDate(event.startAt)}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {formatTimeRange(event.startAt, event.endAt)}
                    {getTimezoneShort() && ` ${getTimezoneShort()}`}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />
              <div>
                <p className="font-medium">{event.locationUrl}</p>
                <p className="text-sm text-muted-foreground">
                  {event.locationType === "ONLINE"
                    ? "Online event"
                    : "In-person event"}
                </p>
              </div>
            </div>

            <section>
              <h2 className="mb-3 text-lg font-semibold">Announcements</h2>
              <div className="rounded-lg border border-dashed border-border bg-muted/30 px-4 py-6 text-center">
                <Megaphone className="mx-auto h-10 w-10 text-muted-foreground" />
                <p className="mt-2 text-sm text-muted-foreground">
                  Announcements coming soon.
                </p>
                <p className="text-xs text-muted-foreground">
                  Create and manage event announcements here.
                </p>
              </div>
            </section>

            <section>
              <h2 className="mb-3 text-lg font-semibold">Participants</h2>
              <OrganizerRegistrations
                eventId={eventId}
                requireApproval={event.requireApproval}
              />
            </section>

            {event.description && (
              <section className="space-y-2">
                <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                  About Event
                </h2>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                  {event.description}
                </p>
              </section>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
