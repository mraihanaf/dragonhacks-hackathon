import { z } from 'zod';

export const sendOtpSchema = z.object({
  phoneNumber: z
    .string()
    .min(1)
    .transform((val) => val.replace(/\+/g, '')),
  code: z.string(),
});

/** Send to a phone number (E.164 without +) or full JID (e.g. xxx@g.us). */
export const sendMessageSchema = z.object({
  to: z
    .string()
    .min(1)
    .transform((val) => val.replace(/\+/g, '')),
  text: z.string().min(1),
});

export const sendGroupMessageSchema = z.object({
  message: z.string().min(1),
});
