import z from "zod";

export const createAnnouncementInputSchema = z.object({
    eventId: z.string(),
    title: z.string(),
    content: z.string(),
})