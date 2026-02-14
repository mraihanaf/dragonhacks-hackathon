import z from "zod";

export const createAnnouncementInputSchema = z.object({
    eventId: z.string(),
    title: z.string(),
    content: z.string(),
})

export const getByEventIdInputSchema = z.object({
    eventId: z.string(),
})

export const announcementItemSchema = z.object({
    id: z.string(),
    title: z.string(),
    content: z.string(),
    createdAt: z.date(),
})

export const getByEventIdOutputSchema = z.object({
    items: z.array(announcementItemSchema),
})