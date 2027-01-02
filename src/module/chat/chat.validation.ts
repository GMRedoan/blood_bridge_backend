import z from "zod";

export const sendChatMessageZodSchema = z.object({
  message: z
  .string()
  .trim()
  .min(1, "Message is required")
  .max(1000, "Message must be less than 1000 characters"),
  sessionId: z.uuid("Session Id must be a valid UUID").optional(),
});