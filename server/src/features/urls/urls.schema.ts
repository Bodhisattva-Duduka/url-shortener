import { z } from 'zod';

export const createUrlSchema = z.object({
  originalUrl: z.string()
    .trim()
    .max(2048, "URL must be at most 2048 characters")
    .transform((value) =>
      /^[a-z][a-z\d+.-]*:\/\//i.test(value) ? value : `https://${value}`
    )
    .pipe(z.httpUrl().max(2048, "URL must be at most 2048 characters")),

  customCode : z.preprocess((val)=> (typeof val === "string" && val.trim() === "") ? undefined : val,
  z.string()
  .trim()
  .min(2, "atleast 2 characters are required")
  .max(10, "exceeded max characters")
  .regex(/^[a-zA-Z0-9]+$/, "Only alphanumeric characters (0-9, A-Z, a-z) are allowed")
  .optional()),

  expiresAt : z.enum(["30min", "4hr", "24hr", "7d", "never"])
})

export const getUrlParamSchema = z.object({
  id : z.string()
        .min(2, "atleast 2 characters are required")
        .max(10, "exceeded max characters")
})

export const createUrlRequestSchema = z.object({
  body: createUrlSchema,
});

export const getUrlRequestSchema = z.object({
  params: getUrlParamSchema,
});
