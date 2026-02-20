"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useEffect } from "react";
import {
  Globe,
  FileText,
  Tag,
  Users,
  Camera,
  ChevronDown,
  Link2,
} from "lucide-react";
import type { EventCategory, EventType, EventVisibility } from "@/types/events";
import {
  EVENT_CATEGORIES,
  EVENT_TYPES,
  EVENT_VISIBILITY,
} from "@/types/events";
import { client } from "@/lib/orpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const inputClass =
  "rounded-xl border border-zinc-200 bg-zinc-50/80 text-zinc-900 placeholder:text-zinc-500 h-10 w-full min-w-0 px-4 py-2 text-sm outline-none transition focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/20 dark:border-white/10 dark:bg-white/5 dark:text-zinc-100 dark:placeholder:text-zinc-500";

const selectClass =
  "rounded-xl border border-zinc-200 bg-zinc-50/80 text-zinc-900 h-10 px-4 py-2 text-sm cursor-pointer outline-none transition focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/20 appearance-none bg-no-repeat bg-[length:1rem] bg-[right_0.75rem_center] pr-10 dark:border-white/10 dark:bg-white/5 dark:text-zinc-100";

function toLabel(value: string) {
  return value
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

function getTimezoneLabel() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const offset = -new Date().getTimezoneOffset();
    const h = Math.floor(Math.abs(offset) / 60);
    const m = Math.abs(offset) % 60;
    const sign = offset >= 0 ? "+" : "-";
    return `GMT${sign}${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")} ${tz.split("/").pop()?.replace("_", " ") ?? tz}`;
  } catch {
    return "GMT+07:00";
  }
}

export function CreateEventForm() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    description: "",
    startAt: "",
    endAt: "",
    bannerUrl: "",
    locationUrl: "",
    requireApproval: false,
    capacity: 50,
    visibility: "PUBLIC" as EventVisibility,
    category: "TECH" as EventCategory,
    type: "SEMINAR" as EventType,
  });

  const update = <K extends keyof typeof form>(
    key: K,
    value: (typeof form)[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError(null);
  };

  useEffect(() => {
    if (form.bannerUrl?.trim()) {
      setCoverPreview(form.bannerUrl);
    } else if (!form.bannerUrl && !coverPreview) {
      setCoverPreview(null);
    }
  }, [form.bannerUrl]);

  const handleCoverClick = () => fileInputRef.current?.click();

  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith("image/")) {
      const url = URL.createObjectURL(file);
      setCoverPreview(url);
      update("bannerUrl", "");
    }
    e.target.value = "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (!form.name.trim()) {
        setError("Event name is required.");
        setLoading(false);
        return;
      }
      const startDate = form.startAt ? new Date(form.startAt) : null;
      const endDate = form.endAt ? new Date(form.endAt) : null;
      if (
        !startDate ||
        !endDate ||
        isNaN(startDate.getTime()) ||
        isNaN(endDate.getTime())
      ) {
        setError("Start and end time are required.");
        setLoading(false);
        return;
      }
      if (startDate >= endDate) {
        setError("End time must be after start time.");
        setLoading(false);
        return;
      }
      if (!form.locationUrl.trim()) {
        setError("Link or address is required.");
        setLoading(false);
        return;
      }
      await client.events.create({
        name: form.name.trim(),
        description: form.description?.trim() || null,
        startAt: startDate,
        endAt: endDate,
        bannerMediaKey: null,
        locationUrl: form.locationUrl.trim(),
        requireApproval: form.requireApproval,
        capacity: form.capacity,
        visibility: form.visibility,
        category: form.category,
        type: form.type,
      });
      router.push("/discover?created=1");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create event.");
    } finally {
      setLoading(false);
    }
  };

  const timezoneLabel = getTimezoneLabel();

  return (
    <div className="mx-auto w-full max-w-5xl">
      <form
        onSubmit={handleSubmit}
        className="grid gap-8 lg:grid-cols-[340px_1fr]"
      >
        <div className="space-y-4">
          <div
            role="button"
            tabIndex={0}
            onClick={handleCoverClick}
            onKeyDown={(e) => e.key === "Enter" && handleCoverClick()}
            className={cn(
              "relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-zinc-200 bg-gradient-to-br from-rose-400/30 to-violet-500/30 cursor-pointer transition hover:border-zinc-300 focus:outline-none focus:ring-2 focus:ring-violet-500/50 dark:border-white/10 dark:from-rose-600/80 dark:to-violet-700/80 dark:hover:border-white/20",
            )}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleCoverChange}
              className="absolute inset-0 cursor-pointer opacity-0"
              aria-label="Upload cover image"
            />
            {coverPreview ? (
              <img
                src={coverPreview}
                alt="Cover"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-4xl font-bold tracking-tight text-zinc-600 dark:text-white/90">
                Cover
              </div>
            )}
            <div className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-zinc-800 shadow-lg transition hover:bg-white dark:bg-white/90 dark:text-zinc-800">
              <Camera className="h-5 w-5" />
            </div>
          </div>

          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Or paste image URL:{" "}
            <input
              type="url"
              placeholder="https://..."
              value={form.bannerUrl ?? ""}
              onChange={(e) => update("bannerUrl", e.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50/80 px-3 py-2 text-xs text-zinc-800 placeholder:text-zinc-500 outline-none focus:border-violet-500/50 dark:border-white/10 dark:bg-white/5 dark:text-zinc-200 dark:placeholder:text-zinc-500"
            />
          </p>
        </div>

        <div className="min-w-0 space-y-6">
          {error && (
            <p
              className="rounded-xl bg-red-500/10 px-4 py-2 text-sm text-red-600 dark:text-red-400"
              role="alert"
            >
              {error}
            </p>
          )}

          <div className="flex justify-end">
            <div className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50/80 px-4 py-2.5 dark:border-white/10 dark:bg-white/5">
              <Globe className="h-4 w-4 shrink-0 text-zinc-500 dark:text-zinc-400" />
              <select
                value={form.visibility}
                onChange={(e) =>
                  update("visibility", e.target.value as EventVisibility)
                }
                className="w-[120px] border-0 bg-transparent py-0 text-sm text-zinc-800 outline-none focus:ring-0 dark:text-zinc-200"
              >
                {EVENT_VISIBILITY.map((v) => (
                  <option
                    key={v}
                    value={v}
                    className="bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-200"
                  >
                    {toLabel(v)}
                  </option>
                ))}
              </select>
              <ChevronDown className="h-4 w-4 shrink-0 text-zinc-500 dark:text-zinc-400" />
            </div>
          </div>

          <div>
            <Input
              type="text"
              placeholder="Event Name"
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              className={cn(inputClass, "h-12 text-lg font-medium")}
              required
            />
          </div>

          <div className="flex gap-3">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                <span className="flex h-2 w-2 rounded-full bg-emerald-500" />
                Start
              </div>
              <div className="flex gap-2">
                <Input
                  type="datetime-local"
                  value={form.startAt}
                  onChange={(e) => update("startAt", e.target.value)}
                  className={cn(inputClass, "min-w-0")}
                  required
                />
              </div>
            </div>
            <div className="flex w-6 shrink-0 flex-col items-center pt-6">
              <div className="h-full w-px border-l border-dashed border-zinc-300 dark:border-white/20" />
            </div>
            <div className="flex flex-1 flex-col gap-1">
              <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                <span className="flex h-2 w-2 rotate-45 rounded-sm bg-violet-500" />
                End
              </div>
              <div className="flex gap-2">
                <Input
                  type="datetime-local"
                  value={form.endAt}
                  onChange={(e) => update("endAt", e.target.value)}
                  className={cn(inputClass, "min-w-0")}
                  required
                />
                <div className="flex shrink-0 items-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50/80 px-3 py-2 text-xs text-zinc-500 dark:border-white/10 dark:bg-white/5 dark:text-zinc-400">
                  <Globe className="h-3.5 w-3.5" />
                  {timezoneLabel}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400">
              <Link2 className="h-4 w-4 shrink-0" />
              <Input
                type="url"
                placeholder="Meeting link or Google Maps link (e.g. Zoom, Google Meet)"
                value={form.locationUrl}
                onChange={(e) => update("locationUrl", e.target.value)}
                className={inputClass}
                required
              />
            </div>
            <p className="pl-6 text-xs text-zinc-500 dark:text-zinc-400">
              Paste a meeting link (e.g. Zoom, Google Meet) or a Google Maps
              link. We&apos;ll automatically detect whether it&apos;s online or
              in-person.
            </p>
          </div>

          <div className="flex items-start gap-2 text-zinc-500 dark:text-zinc-400">
            <FileText className="mt-3 h-4 w-4 shrink-0" />
            <textarea
              placeholder="Add Description"
              value={form.description ?? ""}
              onChange={(e) => update("description", e.target.value)}
              rows={4}
              className={cn(inputClass, "min-h-[100px] resize-y")}
            />
          </div>

          <div className="space-y-4 rounded-2xl border border-zinc-200 bg-zinc-50/50 p-4 dark:border-white/10 dark:bg-white/5">
            <h3 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Event Options
            </h3>

            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400">
                <Tag className="h-4 w-4" />
                <span className="text-sm">Ticket Price</span>
              </div>
              <span className="text-sm text-zinc-700 dark:text-zinc-300">
                Free
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400">
                <Users className="h-4 w-4" />
                <span className="text-sm">Require Approval</span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={form.requireApproval}
                onClick={() => update("requireApproval", !form.requireApproval)}
                className={cn(
                  "relative h-6 w-11 shrink-0 rounded-full transition",
                  form.requireApproval
                    ? "bg-violet-500"
                    : "bg-zinc-300 dark:bg-white/20",
                )}
              >
                <span
                  className={cn(
                    "absolute top-1 h-4 w-4 rounded-full bg-white shadow transition left-1",
                    form.requireApproval && "translate-x-5",
                  )}
                />
              </button>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400">
                <Users className="h-4 w-4" />
                <span className="text-sm">Capacity</span>
              </div>
              <Input
                type="number"
                min={1}
                value={form.capacity || ""}
                onChange={(e) =>
                  update("capacity", parseInt(e.target.value, 10) || 0)
                }
                placeholder="Unlimited"
                className={cn(inputClass, "w-28 text-right")}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs text-zinc-500 dark:text-zinc-400">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) =>
                  update("category", e.target.value as EventCategory)
                }
                className={cn(selectClass, "w-full")}
                style={{
                  backgroundImage:
                    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%239ca3af' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
                }}
              >
                {EVENT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {toLabel(c)}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs text-zinc-500 dark:text-zinc-400">
                Event type
              </label>
              <select
                value={form.type}
                onChange={(e) => update("type", e.target.value as EventType)}
                className={cn(selectClass, "w-full")}
                style={{
                  backgroundImage:
                    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%239ca3af' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
                }}
              >
                {EVENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {toLabel(t)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button
              type="submit"
              disabled={loading}
              className="h-12 rounded-xl bg-zinc-800 px-8 text-base font-medium text-white hover:bg-zinc-700 dark:bg-zinc-200 dark:text-zinc-900 dark:hover:bg-zinc-100"
            >
              {loading ? "Creating..." : "Create Event"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="text-zinc-500 dark:text-zinc-400"
              asChild
            >
              <Link href="/discover">Cancel</Link>
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
