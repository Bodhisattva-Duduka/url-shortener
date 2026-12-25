import { Router } from "express";
import { URLController } from "./urls.controller";

import { validate } from "../../middlewares/validate";

import { getUrlRequestSchema, createUrlRequestSchema } from "./urls.schema";

const router = Router();


router.post(
  '/api/shorten',
  validate(createUrlRequestSchema),
  URLController.createURL
)

router.get(
  '/api/:id',
  validate(getUrlRequestSchema),
  URLController.getURL
)

export default router;
