import { Router } from "express";
import { URLController } from "./urls.controller";

import { validate } from "../../middlewares/validate";

import { getUrlRequestSchema, createUrlRequestSchema } from "./urls.schema";

const router = Router();

router.get(
  '/:id',
  validate(getUrlRequestSchema),
  URLController.getURL
)

router.post(
  '/url',
  validate(createUrlRequestSchema),
  URLController.createURL
)

export default router;