import z from "zod/v4";

export const userSchema = z.object({
    id: z.string(),
    name: z.string(),
    image: z.string().nullable(),
    createdAt: z.date(),
})

export const getByIdInputSchema = z.object({
    id: z.string(),
})