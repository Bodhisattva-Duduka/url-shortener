import { z } from 'zod';
import { createUrlSchema, getUrlParamSchema } from "./urls.schema.js";

export type ShortenedUrlInput = z.infer<typeof getUrlParamSchema>;


export type OriginalURLOutput = string;


export type CreateUrl = z.infer<typeof createUrlSchema>;

export type ShortenedUrlOutput = string;

