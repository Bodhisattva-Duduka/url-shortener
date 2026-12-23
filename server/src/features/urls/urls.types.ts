import { z } from 'zod';
import { createUrlSchema, getUrlSchema } from "./urls.schema";

export type OriginalURL = string;

export type UrlInput = z.infer<typeof getUrlSchema>;

export type CreateUrl = z.infer<typeof createUrlSchema>;