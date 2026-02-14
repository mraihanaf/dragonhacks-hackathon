/** Sesuai backend events.schema getAll output */

export const EVENT_CATEGORIES = [
  "TECH",
  "SCIENCE",
  "MATH",
  "BIOLOGY",
  "SPORTS",
  "SOCIAL_SCIENCE",
  "OTHER",
] as const;
export const EVENT_TYPES = [
  "SEMINAR",
  "WORKSHOP",
  "COMPETITION",
  "BOOTCAMP",
] as const;
export const LOCATION_TYPES = ["ONLINE", "OFFLINE"] as const;
export const EVENT_VISIBILITY = ["PUBLIC", "PRIVATE"] as const;

export type EventCategory = (typeof EVENT_CATEGORIES)[number];
export type EventType = (typeof EVENT_TYPES)[number];
export type LocationType = (typeof LOCATION_TYPES)[number];
export type EventVisibility = (typeof EVENT_VISIBILITY)[number];

/** Payload untuk create event (sesuai backend createInputSchema) */
export interface CreateEventPayload {
  name: string;
  description?: string | null;
  startAt: string; // ISO
  endAt: string;
  bannerUrl?: string | null;
  locationUrl: string;
  locationType: LocationType;
  requireApproval: boolean;
  capacity: number;
  visibility: EventVisibility;
  category: EventCategory;
  type: EventType;
}

export interface EventPerson {
  id: string;
  name: string;
  profilePictureUrl?: string | null;
}

export interface EventItem {
  id: string;
  name: string;
  description?: string | null;
  startAt: string; // ISO date
  endAt: string;
  bannerUrl?: string | null;
  locationUrl: string;
  locationType: LocationType;
  requireApproval: boolean;
  capacity: number;
  visibility: string;
  category: EventCategory;
  type: EventType;
  peopleRegistered: EventPerson[];
  organizers: EventPerson[];
}

export interface EventsGetAllResponse {
  items: EventItem[];
  nextCursor?: string;
  hasNextPage: boolean;
}

export interface EventsGetAllParams {
  category?: EventCategory;
  visibility?: string;
  type?: EventType;
  title?: string;
  locationType?: LocationType;
  limit?: number;
  cursor?: string;
}

export interface EventDetail {
  id: string;
  name: string;
  description?: string | null;
  startAt: string;
  endAt: string;
  bannerUrl?: string | null;
  locationUrl: string;
  locationType: LocationType;
  requireApproval: boolean;
  capacity: number;
  visibility: string;
  category: EventCategory;
  type: EventType;
}
