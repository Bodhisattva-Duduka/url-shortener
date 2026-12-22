import type { RequestHandler } from "express";
import { AppError } from "../utils/AppError.js";

export const notFoundHandler: RequestHandler = (req, res, next) => {
  next(new AppError(`Route ${req.originalUrl} not found`, 404));
};