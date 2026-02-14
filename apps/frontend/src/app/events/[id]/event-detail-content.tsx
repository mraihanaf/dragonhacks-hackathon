"use client";

import Link from "next/link";
import { notFound } from "next/navigation";
import {
  MapPin,
  ArrowLeft,
  ExternalLink,
  ChevronRight,
  UserCircle,
} from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { orpc } from "@/lib/orpc";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CopyLinkButton } from "./copy-link-button";
import { EventDetailRegistration } from "./event-detail-registration";
import { EventDetailOrganizerView } from "./event-detail-organizer-view";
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
    .toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    })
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

function toEventDetail(data: {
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
}): EventDetail {
  return {
    id: data.id,
    name: data.name,
    description: data.description ?? null,
    startAt:
      typeof data.startAt === "string"
        ? data.startAt
        : data.startAt.toISOString(),
    endAt:
      typeof data.endAt === "string" ? data.endAt : data.endAt.toISOString(),
    bannerUrl: data.bannerUrl ?? null,
    locationUrl: data.locationUrl,
    locationType: data.locationType as EventDetail["locationType"],
    requireApproval: data.requireApproval,
    capacity: data.capacity,
    visibility: data.visibility,
    category: data.category as EventDetail["category"],
    type: data.type as EventDetail["type"],
  };
}

export function EventDetailContent({ id }: { id: string }) {
  const queryClient = useQueryClient();
  const query = useQuery(
    orpc.events.getById.queryOptions({
      input: { id },
    })
  );

  if (query.isPending) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
            <Button variant="ghost" size="icon" asChild>
              <Link href="/discover" aria-label="Back">
                <ArrowLeft className="h-5 w-5" />
              </Link>
            </Button>
            <ThemeToggle />
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-8">
          <p className="text-muted-foreground">Loading event…</p>
        </main>
      </div>
    );
  }

  if (query.isError || !query.data) {
    notFound();
  }

  const data = query.data;
  const event = toEventDetail(data);
  const organizerName =
    data.organizers?.[0]?.name ?? undefined;
  const peopleRegistered: EventPerson[] =
    Array.isArray(data.peopleRegistered) ? data.peopleRegistered : [];
  const goingCount = peopleRegistered.length;
  const displayAttendees = peopleRegistered.slice(0, 2);
  const othersCount = Math.max(0, goingCount - 2);

  if (data.user?.isOrganizer) {
    return (
      <EventDetailOrganizerView
        event={event}
        eventId={data.id}
        organizerName={organizerName}
        peopleRegistered={peopleRegistered}
      />
    );
  }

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
            <CopyLinkButton path={`/events/${event.id}`} />
            <Button variant="ghost" size="sm" asChild>
              <Link
                href={`/events/${event.id}`}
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

            <div className="flex flex-col gap-1 text-sm">
              <Link
                href="#"
                className="text-muted-foreground underline-offset-4 hover:underline"
              >
                Contact the Host
              </Link>
              <Link
                href="#"
                className="text-muted-foreground underline-offset-4 hover:underline"
              >
                Report Event
              </Link>
            </div>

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

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-semibold uppercase tracking-wide">
                  Registration
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <EventDetailRegistration
                  event={event}
                  organizerName={organizerName}
                  eventId={data.id}
                  userRegistration={data.user?.registration ?? null}
                  onRegistrationChange={() =>
                    queryClient.invalidateQueries({
                      queryKey: orpc.events.getById.queryOptions({
                        input: { id: data.id },
                      }).queryKey,
                    })
                  }
                />
              </CardContent>
            </Card>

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
