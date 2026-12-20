import { z } from "zod";

export const commentSchema = z.object({
  articleId: z.string().cuid(),
  parentId: z.string().cuid().optional().or(z.literal("")),
  body: z.string().trim().min(2, "Comment is too short").max(2000, "Comment is too long"),
});
