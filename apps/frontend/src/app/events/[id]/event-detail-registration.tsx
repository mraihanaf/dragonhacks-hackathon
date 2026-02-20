"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Users, Ticket } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { QRCodeSVG } from "qrcode.react";
import { orpc, client } from "@/lib/orpc";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import type { EventDetail } from "@/types/events";

type UserRegistration = {
  id: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "WAITLIST";
  checkedInAt?: Date | string | null;
  createdAt: Date | string;
};

type Props = {
  event: EventDetail;
  organizerName?: string;
  eventId: string;
  userRegistration: UserRegistration | null;
  onRegistrationChange?: () => void;
};

const STATUS_LABELS: Record<string, string> = {
  PENDING: "Pending approval",
  WAITLIST: "Waitlisted",
  APPROVED: "Approved",
  REJECTED: "Registration declined",
};

export function EventDetailRegistration({
  event,
  organizerName,
  eventId,
  userRegistration,
  onRegistrationChange,
}: Props) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [joinSuccessOpen, setJoinSuccessOpen] = useState(false);
  const [ticketDialogOpen, setTicketDialogOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const invalidate = () => {
    queryClient.invalidateQueries({
      queryKey: orpc.events.getById.queryOptions({ input: { id: eventId } })
        .queryKey,
    });
    onRegistrationChange?.();
  };

  const registerMutation = useMutation({
    mutationFn: () => client.events.registrations.register({ eventId }),
    onSuccess: () => {
      setError(null);
      setJoinSuccessOpen(true);
      invalidate();
    },
    onError: (err: { message?: string; status?: number }) => {
      const msg = err?.message ?? "";
      const isUnauthorized =
        err?.status === 401 ||
        msg.toUpperCase().includes("UNAUTHORIZED") ||
        msg.toLowerCase().includes("unauthorized");
      if (isUnauthorized) {
        const callbackUrl = `/events/${eventId}`;
        router.push(`/signin?callbackUrl=${encodeURIComponent(callbackUrl)}`);
        return;
      }
      setError(msg || "Failed to join");
    },
  });

  const unregisterMutation = useMutation({
    mutationFn: () => client.events.registrations.unregister({ eventId }),
    onSuccess: () => {
      setError(null);
      invalidate();
    },
    onError: (err: { message?: string }) => {
      setError(err?.message ?? "Failed to cancel");
    },
  });

  const handleJoin = () => {
    setError(null);
    registerMutation.mutate();
  };

  const handleUnregister = () => {
    setError(null);
    unregisterMutation.mutate();
  };

  const loading = registerMutation.isPending || unregisterMutation.isPending;
  const label = event.requireApproval ? "Request to Join" : "Join";

  if (userRegistration) {
    const status = userRegistration.status;
    const isApproved = status === "APPROVED";
    const isPendingOrWaitlist = status === "PENDING" || status === "WAITLIST";
    const isRejected = status === "REJECTED";

    return (
      <>
        <div className="space-y-4">
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium text-muted-foreground">
              {STATUS_LABELS[status] ?? status}
            </p>
            {organizerName && (
              <p className="text-xs text-muted-foreground">
                Hosted by {organizerName}
              </p>
            )}
          </div>
          {error && (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          )}
          {isApproved && (
            <Button
              size="lg"
              variant="secondary"
              className="w-full gap-2"
              onClick={() => setTicketDialogOpen(true)}
            >
              <Ticket className="h-4 w-4" />
              My Ticket
            </Button>
          )}
          {isPendingOrWaitlist && (
            <Button
              size="sm"
              variant="ghost"
              className="w-full text-muted-foreground"
              onClick={handleUnregister}
              disabled={loading}
            >
              Cancel registration
            </Button>
          )}
          {isRejected && (
            <p className="text-sm text-muted-foreground">
              Your registration was not approved for this event.
            </p>
          )}
        </div>

        <Dialog open={ticketDialogOpen} onOpenChange={setTicketDialogOpen}>
          <DialogContent className="flex flex-col items-center text-center">
            <p className="text-lg font-semibold">My Ticket</p>
            <p className="text-sm text-muted-foreground">
              Show this QR code at check-in
            </p>
            <div className="rounded-lg border border-border bg-white p-4">
              <QRCodeSVG
                value={userRegistration.id}
                size={200}
                level="M"
                includeMargin
              />
            </div>
            <Button
              className="mt-4 w-full"
              onClick={() => setTicketDialogOpen(false)}
            >
              Close
            </Button>
          </DialogContent>
        </Dialog>
      </>
    );
  }

  return (
    <>
      <div className="space-y-4">
        {event.requireApproval && (
          <div className="flex items-start gap-3 rounded-lg border border-border bg-muted/50 px-4 py-3">
            <Users className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
            <div>
              <p className="font-medium">Approval Required</p>
              <p className="text-sm text-muted-foreground">
                Your registration is subject to host approval.
              </p>
            </div>
          </div>
        )}
        <p className="text-sm text-muted-foreground">
          Welcome! To join the event, please register below.
        </p>
        {organizerName && (
          <p className="text-xs text-muted-foreground">
            Hosted by {organizerName}
          </p>
        )}
        {error && (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        )}
        <Button
          size="lg"
          className="w-full"
          onClick={handleJoin}
          disabled={loading}
        >
          {loading ? "Joining…" : label}
        </Button>
      </div>

      <Dialog open={joinSuccessOpen} onOpenChange={setJoinSuccessOpen}>
        <DialogContent className="text-center">
          <p className="text-2xl font-bold">You&apos;re in.</p>
          <p className="mt-2 text-sm text-muted-foreground">
            You&apos;ve joined {event.name}. We&apos;ll see you there!
          </p>
          <Button
            className="mt-6 w-full"
            onClick={() => setJoinSuccessOpen(false)}
          >
            Done
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
