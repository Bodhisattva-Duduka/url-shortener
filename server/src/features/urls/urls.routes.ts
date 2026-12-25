import { Router } from "express";
import { URLController } from "./urls.controller.js";

import { validate } from "../../middlewares/validate.js";

import { getUrlRequestSchema, createUrlRequestSchema } from "./urls.schema.js";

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

router.get(
  '/:id',
  validate(getUrlRequestSchema),
  URLController.getURL
)

export default router;
