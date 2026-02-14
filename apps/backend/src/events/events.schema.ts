import z from "zod";
import { registrationStatusEnum } from "./registrations/registrations.schema";

export const eventCategoryEnum = z.enum(['TECH', 'SCIENCE', 'MATH', 'BIOLOGY', 'SPORTS', 'SOCIAL_SCIENCE', 'OTHER'])
export const eventLocationTypeEnum = z.enum(['ONLINE', 'OFFLINE'])
export const eventVisibilityEnum = z.enum(['PUBLIC', 'PRIVATE'])
export const eventTypeEnum = z.enum(['SEMINAR', 'WORKSHOP', 'COMPETITION', 'BOOTCAMP'])

export const eventSchema = z.object({
    id: z.string(),
    name: z.string(),
    description: z.string().optional().nullable(),
    startAt: z.date(),
    endAt: z.date(),
    bannerUrl: z.string().optional().nullable(),
    locationUrl: z.string(),
    locationType: eventLocationTypeEnum,
    requireApproval: z.boolean(),
    capacity: z.number(),
    visibility: eventVisibilityEnum,
    category: eventCategoryEnum,
    type: eventTypeEnum,
    createdAt: z.date(),
})

const peopleSchema = z.object({
    id: z.string(),
    name: z.string(),
    profilePictureUrl: z.string().optional().nullable(),
})

export const getByIdInputSchema = z.object({
    id: z.string(),
})

export const getByIdOutputSchema = z.object({
    ...eventSchema.shape,
    peopleRegistered: z.array(peopleSchema),
    organizers: z.array(peopleSchema),
    user: z.object({
        isOrganizer: z.boolean(),
        registration: z.object({
            id: z.string(),
            status: registrationStatusEnum,
            checkedInAt: z.date().optional().nullable(),
            createdAt: z.date(),
        }).optional().nullable(),
    })
})

export const getAllInputSchema = z.object({
    category: eventCategoryEnum.optional(),
    visibility: eventVisibilityEnum.optional(),
    type: eventTypeEnum.optional(),
    title: z.string().optional(),
    locationType: eventLocationTypeEnum.optional(),
    limit: z.number().int().min(1).max(50).default(20),
    cursor: z.string().optional(),
})

export const getAllOutputSchema = z.object({
    items: z.array(z.object({
        ...eventSchema.shape,
        peopleRegistered: z.array(peopleSchema),
        organizers: z.array(peopleSchema),
    })),
    nextCursor: z.string().optional(),
    hasNextPage: z.boolean(),
})

export const getBySlugInputSchema = z.object({
    slug: z.string().min(1),
})

export const getBySlugOutputSchema = eventSchema

export const createInputSchema = z.object({
    name: z.string().min(1),
    description: z.string().optional().nullable(),
    startAt: z.date(),
    endAt: z.date(),
    bannerMediaKey: z.string().optional().nullable(),
    locationUrl: z.string(),
    locationType: eventLocationTypeEnum.optional(),
    requireApproval: z.boolean(),
    capacity: z.number(),
    visibility: eventVisibilityEnum,
    category: eventCategoryEnum,
    type: eventTypeEnum,
})

export const updateByIdInputSchema = z.object({
    id: z.string(),
    name: z.string().min(1),
    description: z.string().optional().nullable(),
    startAt: z.date(),
    endAt: z.date(),
    bannerMediaKey: z.string().optional().nullable(),
    locationUrl: z.string(),
    locationType: eventLocationTypeEnum,
    requireApproval: z.boolean(),
    capacity: z.number(),
    visibility: eventVisibilityEnum,
    category: eventCategoryEnum,
    type: eventTypeEnum,
})

export const updateOutputSchema = eventSchema

export const deleteByIdInputSchema = z.object({
    id: z.string(),
})

export const getBannerUploadUrlOutputSchema = z.object({
    uploadUrl: z.string(),
    key: z.string(),
})