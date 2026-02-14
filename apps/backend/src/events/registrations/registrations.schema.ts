import { z } from "zod"

export const registrationStatusEnum = z.enum(['PENDING', 'APPROVED', 'REJECTED', 'WAITLIST'])

export const registerOutputSchema = z.object({
    id: z.string(),
    status: registrationStatusEnum,
})

export const eventIdInputSchema = z.object({
    eventId: z.string(),
})

export const eventIdRegistrationIdInputSchema = z.object({
    eventId: z.string(),
    registrationId: z.string(),
})

export const eventIdUserIdInputSchema = z.object({
    eventId: z.string(),
    userId: z.string(),
})

export const getAllRegistrationsByEventIdInputSchema = z.object({
    eventId: z.string(),
    cursor: z.string().optional(),
    limit: z.number().optional(),
})

export const getAllRegistrationsByEventIdOutputSchema = z.object({
    items: z.array(z.object({
        id: z.string(),
        status: registrationStatusEnum,
        checkedInAt: z.date().optional().nullable(),
        user: z.object({
            id: z.string(),
            name: z.string(),
            profilePictureUrl: z.string().optional().nullable(),
        }),
        createdAt: z.date(),
    })),
    nextCursor: z.string().optional(),
    hasNextPage: z.boolean(),
})