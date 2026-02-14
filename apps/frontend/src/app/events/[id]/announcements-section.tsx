"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Megaphone, Plus, Send, Loader2 } from "lucide-react";
import { orpc } from "@/lib/orpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

function timeAgo(dateStr: string | Date) {
  const d = typeof dateStr === "string" ? new Date(dateStr) : dateStr;
  const diff = Date.now() - d.getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

type Props = {
  eventId: string;
  isOrganizer: boolean;
};

export function AnnouncementsSection({ eventId, isOrganizer }: Props) {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const announcementsQuery = useQuery(
    orpc.events.announcements.getByEventId.queryOptions({
      input: { eventId },
    })
  );

  const createMutation = useMutation(
    orpc.events.announcements.create.mutationOptions({
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: orpc.events.announcements.getByEventId.queryOptions({
            input: { eventId },
          }).queryKey,
        });
        setTitle("");
        setContent("");
        setShowForm(false);
      },
    })
  );

  const items = announcementsQuery.data?.items ?? [];

  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Announcements</h2>
        {isOrganizer && !showForm && (
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => setShowForm(true)}
          >
            <Plus className="h-4 w-4" />
            New
          </Button>
        )}
      </div>

      {/* Create form */}
      {isOrganizer && showForm && (
        <Card className="mb-4">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">
              New Announcement
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 pt-0">
            <Input
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={createMutation.isPending}
            />
            <textarea
              placeholder="Write your announcement..."
              className="border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 dark:bg-input/30 min-h-[80px] w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:ring-[3px]"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              disabled={createMutation.isPending}
            />
            {createMutation.isError && (
              <p className="text-xs text-destructive">
                {createMutation.error?.message ?? "Failed to send"}
              </p>
            )}
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                className="gap-1.5"
                disabled={
                  !title.trim() ||
                  !content.trim() ||
                  createMutation.isPending
                }
                onClick={() =>
                  createMutation.mutate({ eventId, title, content })
                }
              >
                {createMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                Send
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setShowForm(false);
                  setTitle("");
                  setContent("");
                }}
                disabled={createMutation.isPending}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Loading */}
      {announcementsQuery.isPending && (
        <div className="rounded-lg border border-dashed border-border bg-muted/30 px-4 py-6 text-center">
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
          <p className="mt-2 text-sm text-muted-foreground">Loading...</p>
        </div>
      )}

      {/* Empty */}
      {announcementsQuery.isSuccess && items.length === 0 && (
        <div className="rounded-lg border border-dashed border-border bg-muted/30 px-4 py-6 text-center">
          <Megaphone className="mx-auto h-10 w-10 text-muted-foreground" />
          <p className="mt-2 text-sm text-muted-foreground">
            No announcements yet.
          </p>
          {isOrganizer && (
            <p className="text-xs text-muted-foreground">
              Create one to notify all registered participants.
            </p>
          )}
        </div>
      )}

      {/* List */}
      {items.length > 0 && (
        <div className="space-y-3">
          {items.map((a) => (
            <Card key={a.id}>
              <CardContent className="py-4">
                <div className="mb-1 flex items-center justify-between gap-2">
                  <h3 className="font-medium">{a.title}</h3>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {timeAgo(a.createdAt)}
                  </span>
                </div>
                <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                  {a.content}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
