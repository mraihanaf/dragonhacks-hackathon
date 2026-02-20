"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Search, QrCode, Check, X, UserCheck } from "lucide-react";
import { orpc, client } from "@/lib/orpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AttendanceQrScanner } from "./attendance-qr-scanner";

type RegistrationItem = {
  id: string;
  status: string;
  checkedInAt?: Date | string | null;
  user: { id: string; name: string; profilePictureUrl?: string | null };
  createdAt: Date | string;
};

type Props = {
  eventId: string;
  requireApproval: boolean;
};

function formatCheckedInAt(
  checkedInAt: Date | string | null | undefined,
): string {
  if (!checkedInAt) return "—";
  const d =
    typeof checkedInAt === "string" ? new Date(checkedInAt) : checkedInAt;
  return d.toLocaleString();
}

export function OrganizerRegistrations({ eventId, requireApproval }: Props) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [qrOpen, setQrOpen] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const { data, isPending, isError } = useQuery(
    orpc.events.registrations.getAllRegistrationsByEventId.queryOptions({
      input: { eventId, limit: 50 },
    }),
  );

  const invalidate = () => {
    queryClient.invalidateQueries({
      queryKey:
        orpc.events.registrations.getAllRegistrationsByEventId.queryOptions({
          input: { eventId },
        }).queryKey,
    });
  };

  const registerAttendanceMutation = useMutation({
    mutationFn: ({ registrationId }: { registrationId: string }) =>
      client.events.registrations.registerAttandance({
        eventId,
        registrationId,
      }),
    onSuccess: () => {
      setActionError(null);
      invalidate();
    },
    onError: (err: { message?: string }) => {
      setActionError(err?.message ?? "Failed to check in");
    },
  });

  const unregisterAttendanceMutation = useMutation({
    mutationFn: ({ registrationId }: { registrationId: string }) =>
      client.events.registrations.unregisterAttandance({
        eventId,
        registrationId,
      }),
    onSuccess: () => {
      setActionError(null);
      invalidate();
    },
    onError: (err: { message?: string }) => {
      setActionError(err?.message ?? "Failed to undo check-in");
    },
  });

  const approveMutation = useMutation({
    mutationFn: ({ registrationId }: { registrationId: string }) =>
      client.events.registrations.approveRegistration({
        eventId,
        registrationId,
      }),
    onSuccess: () => invalidate(),
    onError: (err: { message?: string }) => {
      setActionError(err?.message ?? "Failed to approve");
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({ registrationId }: { registrationId: string }) =>
      client.events.registrations.rejectRegistration({
        eventId,
        registrationId,
      }),
    onSuccess: () => invalidate(),
    onError: (err: { message?: string }) => {
      setActionError(err?.message ?? "Failed to reject");
    },
  });

  const handleQrScan = (registrationId: string) => {
    setActionError(null);
    registerAttendanceMutation.mutate({ registrationId });
  };

  const items: RegistrationItem[] = data?.items ?? [];
  const filtered = search.trim()
    ? items.filter((r) =>
        r.user.name.toLowerCase().includes(search.trim().toLowerCase()),
      )
    : items;
  const pendingItems = requireApproval
    ? items.filter((r) => r.status === "PENDING" || r.status === "WAITLIST")
    : [];

  if (isPending) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Participants</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Loading…</p>
        </CardContent>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Participants</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-destructive">
            Failed to load participants.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <div className="space-y-6">
        {requireApproval && pendingItems.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Pending approval</CardTitle>
              <p className="text-sm text-muted-foreground">
                Approve or reject registration requests.
              </p>
            </CardHeader>
            <CardContent className="space-y-3">
              {pendingItems.map((r) => (
                <div
                  key={r.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3"
                >
                  <div>
                    <p className="font-medium">{r.user.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {r.status} · {formatCheckedInAt(r.createdAt)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() =>
                        approveMutation.mutate({ registrationId: r.id })
                      }
                      disabled={approveMutation.isPending}
                    >
                      <Check className="h-3.5 w-3.5 mr-1" />
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() =>
                        rejectMutation.mutate({ registrationId: r.id })
                      }
                      disabled={rejectMutation.isPending}
                    >
                      <X className="h-3.5 w-3.5 mr-1" />
                      Reject
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <CardTitle className="text-base">Attendance</CardTitle>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setQrOpen(true)}
                className="gap-1.5"
              >
                <QrCode className="h-4 w-4" />
                Check in via QR
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by participant name…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="max-w-sm"
              />
            </div>
            {actionError && (
              <p className="text-sm text-destructive">{actionError}</p>
            )}
            <div className="space-y-2">
              {filtered.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No participants yet.
                </p>
              ) : (
                filtered.map((r) => (
                  <div
                    key={r.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3"
                  >
                    <div>
                      <p className="font-medium">{r.user.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {r.status} · Check-in:{" "}
                        {formatCheckedInAt(r.checkedInAt)}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      {r.status === "APPROVED" && !r.checkedInAt && (
                        <Button
                          size="sm"
                          onClick={() =>
                            registerAttendanceMutation.mutate({
                              registrationId: r.id,
                            })
                          }
                          disabled={registerAttendanceMutation.isPending}
                          className="gap-1"
                        >
                          <UserCheck className="h-3.5 w-3.5" />
                          Check in
                        </Button>
                      )}
                      {r.status === "APPROVED" && r.checkedInAt && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() =>
                            unregisterAttendanceMutation.mutate({
                              registrationId: r.id,
                            })
                          }
                          disabled={unregisterAttendanceMutation.isPending}
                        >
                          Undo check-in
                        </Button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <AttendanceQrScanner
        open={qrOpen}
        onOpenChange={setQrOpen}
        eventId={eventId}
        onScanSuccess={handleQrScan}
        onError={setActionError}
      />
    </>
  );
}
