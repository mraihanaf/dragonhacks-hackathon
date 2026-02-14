import { oc } from "@orpc/contract"
import { createAnnouncementInputSchema } from "./announcement.schema"

const create = oc.route({
    path: "/events/{eventId}/announcements",
    method: "POST",
    tags: ["Announcements"],
}).input(createAnnouncementInputSchema)

export const announcementsContract = {
    create
}