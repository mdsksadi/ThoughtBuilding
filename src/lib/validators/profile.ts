import { z } from "zod";

const emptyToUndefined = (v: unknown) => (typeof v === "string" && v.trim() === "" ? undefined : v);

const optionalUrl = z.preprocess(
  emptyToUndefined,
  z.string().url("Enter a valid URL").max(300).optional(),
);
const optionalImageReference = z.string().max(500).optional().or(z.literal("")).refine(
  (value) => !value
    || /^https?:\/\/\S+$/i.test(value)
    || (/^\/uploads\/[a-zA-Z0-9._/-]+$/.test(value) && !value.split("/").includes("..")),
  "Use an HTTP(S) URL or a local /uploads/... path",
);

export const profileSchema = z.object({
  name: z.string().min(2).max(80),
  username: z
    .string()
    .min(3)
    .max(30)
    .regex(/^[a-z0-9_]+$/, "Username can contain lowercase letters, numbers, and underscores"),
  displayName: z.string().max(80).optional().or(z.literal("")),
  penName: z.string().max(80).optional().or(z.literal("")),
  bio: z.string().max(600).optional().or(z.literal("")),
  profession: z.string().max(80).optional().or(z.literal("")),
  country: z.string().max(80).optional().or(z.literal("")),
  websiteUrl: optionalUrl.or(z.literal("")),
  twitterUrl: optionalUrl.or(z.literal("")),
  linkedinUrl: optionalUrl.or(z.literal("")),
  githubUrl: optionalUrl.or(z.literal("")),
  image: optionalImageReference,
  coverImage: optionalImageReference,
  isPublic: z.boolean().default(true),
  showEmail: z.boolean().default(false),
});

export type ProfileInput = z.infer<typeof profileSchema>;
