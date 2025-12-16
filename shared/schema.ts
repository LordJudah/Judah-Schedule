import { z } from "zod";

// User schema for Google OAuth
export const userSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  name: z.string(),
  picture: z.string().optional(),
  accessToken: z.string(),
  refreshToken: z.string().optional(),
});

export type User = z.infer<typeof userSchema>;

// Content schema matching Google Sheets structure
export const contentSchema = z.object({
  queueId: z.string(),
  prompt: z.string(),
  scheduledDateTime: z.string(),
  platform: z.enum(["multi", "instagram", "youtube", "facebook"]),
  priority: z.enum(["low", "normal", "high", "urgent"]),
  tags: z.string(),
  attachedFileUrls: z.array(z.string()),
  contentType: z.enum(["standard", "reel", "story", "short"]),
  customInstructions: z.string().optional(),
  status: z.enum(["pending", "processing", "posted", "failed"]),
});

export const insertContentSchema = contentSchema.omit({ queueId: true, status: true });

export type Content = z.infer<typeof contentSchema>;
export type InsertContent = z.infer<typeof insertContentSchema>;
