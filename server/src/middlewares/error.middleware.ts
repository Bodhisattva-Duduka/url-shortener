import type { ErrorRequestHandler } from "express";
import mongoose from "mongoose";
import { ZodError } from "zod";

import { AppError } from "../utils/AppError.js";

export const errorHandler: ErrorRequestHandler = (
  err,
  req,
  res,
  next
) => {
  let error = err;

  // Zod validation errors
  if (error instanceof ZodError) {
    error = new AppError(
      error.issues.map((issue) => issue.message).join(", "),
      400
    );
  }

  // Mongoose validation errors
  else if (error instanceof mongoose.Error.ValidationError) {
    error = new AppError(error.message, 400);
  }

  // Invalid MongoDB ObjectId
  else if (error instanceof mongoose.Error.CastError) {
    error = new AppError("Invalid resource identifier", 400);
  }

  // MongoDB Duplicate Key Error (E11000)
  else if (typeof error === "object" && error !== null && error.code === 11000) {
    const field = Object.keys(error.keyValue || {})[0] || "field";
    error = new AppError(`Duplicate value for ${field}`, 409);
  }

  // Handle application errors
  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });

    return;
  }

  // Handle unexpected errors
  console.error(error);

  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};