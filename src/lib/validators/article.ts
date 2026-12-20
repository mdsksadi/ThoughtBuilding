import { z } from "zod";

export const articleStatusSchema = z.enum([
  "DRAFT",
  "SUBMITTED",
  "UNDER_REVIEW",
  "CHANGES_REQUESTED",
  "APPROVED",
  "PUBLISHED",
  "REJECTED",
  "ARCHIVED",
]);

export const articleLanguageSchema = z.enum(["EN", "BN"]);

const tiptapDocSchema = z.object({
  type: z.literal("doc"),
  content: z.array(z.any()).optional(),
});

export const articleEditorSchema = z.object({
  title: z.string().min(5, "Title is too short").max(180),
  subtitle: z.string().max(280).optional().or(z.literal("")),
  excerpt: z.string().max(500).optional().or(z.literal("")),
  categoryId: z.string().cuid().optional().or(z.literal("")),
  language: articleLanguageSchema.default("EN"),
  tags: z.string().max(300).optional().or(z.literal("")), // comma-separated
  coverImage: z
    .string()
    .max(500)
    .optional()
    .or(z.literal(""))
    .refine(
      (v) => !v
        || /^https?:\/\/\S+$/i.test(v)
        || (/^\/uploads\/[a-zA-Z0-9._/-]+$/.test(v) && !v.split("/").includes("..")),
      "Use an HTTP(S) URL or a local /uploads/... path",
    ),
  content: tiptapDocSchema,
  seoTitle: z.string().max(180).optional().or(z.literal("")),
  seoDescription: z.string().max(300).optional().or(z.literal("")),
});

export type ArticleEditorInput = z.infer<typeof articleEditorSchema>;

export const reviewDecisionSchema = z.object({
  articleId: z.string().cuid(),
  decision: z.enum(["UNDER_REVIEW", "CHANGES_REQUESTED", "APPROVED", "REJECTED", "PUBLISHED"]),
  notes: z.string().max(5000).optional().or(z.literal("")),
});
