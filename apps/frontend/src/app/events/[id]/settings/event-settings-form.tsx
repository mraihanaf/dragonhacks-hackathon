"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { orpc, client } from "@/lib/orpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  EVENT_CATEGORIES,
  EVENT_TYPES,
  LOCATION_TYPES,
  EVENT_VISIBILITY,
  type EventCategory,
  type EventType,
  type LocationType,
  type EventVisibility,
} from "@/types/events";

function toDatetimeLocal(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

type Props = {
  eventId: string;
};

export function EventSettingsForm({ eventId }: Props) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);

  const { data, isPending, isError } = useQuery(
    orpc.events.getById.queryOptions({ input: { id: eventId } }),
  );

  const updateMutation = useMutation({
    mutationFn: (input: {
      id: string;
      name: string;
      description?: string | null;
      startAt: Date;
      endAt: Date;
      bannerMediaKey?: string | null;
      locationUrl: string;
      locationType: LocationType;
      requireApproval: boolean;
      capacity: number;
      visibility: EventVisibility;
      category: EventCategory;
      type: EventType;
    }) => client.events.updateById(input),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: orpc.events.getById.queryOptions({ input: { id: eventId } })
          .queryKey,
      });
      router.push(`/events/${eventId}`);
    },
    onError: (err: { message?: string }) => {
      setError(err?.message ?? "Failed to update");
    },
  });

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");
  const [locationUrl, setLocationUrl] = useState("");
  const [locationType, setLocationType] = useState<LocationType>("ONLINE");
  const [requireApproval, setRequireApproval] = useState(false);
  const [capacity, setCapacity] = useState(10);
  const [visibility, setVisibility] = useState<EventVisibility>("PUBLIC");
  const [category, setCategory] = useState<EventCategory>("OTHER");
  const [type, setType] = useState<EventType>("SEMINAR");
  const [initialized, setInitialized] = useState(false);

  if (data && !initialized) {
    setName(data.name);
    setDescription(data.description ?? "");
    setStartAt(
      toDatetimeLocal(
        typeof data.startAt === "string"
          ? data.startAt
          : (data.startAt as Date).toISOString(),
      ),
    );
    setEndAt(
      toDatetimeLocal(
        typeof data.endAt === "string"
          ? data.endAt
          : (data.endAt as Date).toISOString(),
      ),
    );
    setLocationUrl(data.locationUrl);
    setLocationType(data.locationType as LocationType);
    setRequireApproval(data.requireApproval);
    setCapacity(data.capacity);
    setVisibility(data.visibility as EventVisibility);
    setCategory(data.category as EventCategory);
    setType(data.type as EventType);
    setInitialized(true);
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!data?.user?.isOrganizer) {
      setError("Only organizers can edit this event");
      return;
    }
    const start = new Date(startAt);
    const end = new Date(endAt);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      setError("Invalid date");
      return;
    }
    if (start >= end) {
      setError("Start must be before end");
      return;
    }
    updateMutation.mutate({
      id: eventId,
      name,
      description: description || null,
      startAt: start,
      endAt: end,
      bannerMediaKey: null,
      locationUrl,
      locationType,
      requireApproval,
      capacity,
      visibility,
      category,
      type,
    });
  };

  if (isPending || !data) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8">
        <p className="text-muted-foreground">Loading…</p>
      </div>
    );
  }

  if (isError || !data.user?.isOrganizer) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8">
        <p className="text-destructive">
          You don’t have permission to edit this event.
        </p>
        <Button className="mt-4" asChild>
          <Link href={`/events/${eventId}`}>Back to event</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <Button variant="ghost" size="sm" className="mb-4 gap-1.5" asChild>
        <Link href={`/events/${eventId}`}>
          <ArrowLeft className="h-4 w-4" />
          Back to event
        </Link>
      </Button>
      <Card>
        <CardHeader>
          <CardTitle>Event settings</CardTitle>
          <CardDescription>
            Update event details. Only organizers can edit.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            )}
            <div>
              <label className="text-sm font-medium">Name</label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm font-medium">Start</label>
                <Input
                  type="datetime-local"
                  value={startAt}
                  onChange={(e) => setStartAt(e.target.value)}
                  required
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm font-medium">End</label>
                <Input
                  type="datetime-local"
                  value={endAt}
                  onChange={(e) => setEndAt(e.target.value)}
                  required
                  className="mt-1"
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">Location URL</label>
              <Input
                value={locationUrl}
                onChange={(e) => setLocationUrl(e.target.value)}
                required
                className="mt-1"
                placeholder="Address or meeting link"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Location type</label>
              <select
                value={locationType}
                onChange={(e) =>
                  setLocationType(e.target.value as LocationType)
                }
                className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                {LOCATION_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="requireApproval"
                checked={requireApproval}
                onChange={(e) => setRequireApproval(e.target.checked)}
                className="h-4 w-4 rounded border-input"
              />
              <label htmlFor="requireApproval" className="text-sm font-medium">
                Require approval for registration
              </label>
            </div>
            <div>
              <label className="text-sm font-medium">Capacity</label>
              <Input
                type="number"
                min={1}
                value={capacity}
                onChange={(e) => setCapacity(Number(e.target.value) || 1)}
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Visibility</label>
              <select
                value={visibility}
                onChange={(e) =>
                  setVisibility(e.target.value as EventVisibility)
                }
                className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                {EVENT_VISIBILITY.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as EventCategory)}
                className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                {EVENT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as EventType)}
                className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                {EVENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-2 pt-4">
              <Button type="submit" disabled={updateMutation.isPending}>
                {updateMutation.isPending ? "Saving…" : "Save changes"}
              </Button>
              <Button type="button" variant="outline" asChild>
                <Link href={`/events/${eventId}`}>Cancel</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
