import { z } from 'zod';

export const createUrlSchema = z.object({
  originalUrl : z.httpUrl().max(2048, "URL must be at most 2048 characters"),

  customCode : z.preprocess((val)=> (typeof val === "string" && val.trim() === "") ? undefined : val,
  z.string()
  .trim()
  .min(2, "atleast 2 characters are required")
  .max(10, "exceeded max characters")
  .optional()),

  expiresAt : z.enum(["30min", "4hr", "24hr", "7d", "forever"])
})

export const getUrlSchema = z.object({
  id : z.string()
        .min(2, "atleast 2 characters are required")
        .max(10, "exceeded max characters")
})
