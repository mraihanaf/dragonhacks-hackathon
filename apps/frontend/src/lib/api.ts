const API_BASE =
  typeof window !== "undefined"
    ? (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001")
    : (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001");

export function getApiBaseUrl() {
  return API_BASE;
}

export type CreateEventPayload = import("@/types/events").CreateEventPayload;

export type EventDetail = import("@/types/events").EventDetail;

export async function getEventById(
  id: string,
  options?: { signal?: AbortSignal },
): Promise<EventDetail> {
  const res = await fetch(`${API_BASE}/events/${id}`, {
    credentials: "include",
    signal: options?.signal,
  });
  if (!res.ok) {
    if (res.status === 404) throw new Error("Event not found");
    const text = await res.text();
    throw new Error(text || `HTTP ${res.status}`);
  }
  const data = await res.json();
  if (data.startAt && typeof data.startAt === "string")
    return data as EventDetail;
  return {
    ...data,
    startAt: data.startAt ? new Date(data.startAt).toISOString() : "",
    endAt: data.endAt ? new Date(data.endAt).toISOString() : "",
  } as EventDetail;
}

export async function registerForEvent(
  eventId: string,
  options?: { signal?: AbortSignal },
): Promise<void> {
  const res = await fetch(`${API_BASE}/events/${eventId}/registrations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    signal: options?.signal,
  });
  if (!res.ok) {
    if (res.status === 401) throw new Error("UNAUTHORIZED");
    const text = await res.text();
    throw new Error(text || `HTTP ${res.status}`);
  }
}

export async function createEvent(
  payload: CreateEventPayload,
  options?: { signal?: AbortSignal },
): Promise<{ id: string }> {
  const res = await fetch(`${API_BASE}/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    credentials: "include",
    signal: options?.signal,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `HTTP ${res.status}`);
  }
  return res.json() as Promise<{ id: string }>;
}
