import z from "zod";

export const addOrganizerInputSchema = z.object({
    eventId: z.string(),
    user: z.email().or(z.string()) // email or phone number
})

export const removeOrganizerInputSchema = z.object({
    eventId: z.string(),
    userId: z.string(),
})