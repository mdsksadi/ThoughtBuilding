import { z } from "zod";

export const createReportSchema = z.object({
  targetType: z.enum(["ARTICLE", "COMMENT", "USER"]),
  articleId: z.string().cuid().optional().or(z.literal("")),
  commentId: z.string().cuid().optional().or(z.literal("")),
  targetUserId: z.string().cuid().optional().or(z.literal("")),
  reason: z.string().trim().min(5, "Please provide a reason").max(200),
  details: z.string().trim().max(2000).optional().or(z.literal("")),
});
