import { Request, Response, NextFunction } from "express";
import multer from "multer";
import { ApiError } from "./apiError";
import { MulterFileTypeError } from "./multerError";

export const globalErrorHandler = (
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  let error: ApiError;

  // Normalize error
  if (err instanceof ApiError) {
    error = err;
  } else {
    error = new ApiError("Something went wrong", 500);
    error.isOperational = false;
  }

  // ---- Transform known errors ----
  if (err instanceof multer.MulterError) {
    error = new ApiError(err.message, 400);
  }

  if (err instanceof MulterFileTypeError) {
    error = err;
  }

  if ((err as any)?.name === "CastError") {
    error = new ApiError("Invalid ID format", 400);
  }

  if ((err as any)?.code === 11000) {
    error = new ApiError("Duplicate field value entered", 400);
  }

  if ((err as any)?.name === "ValidationError") {
    const messages = Object.values((err as any).errors).map(
      (val: any) => val.message
    );
    error = new ApiError(messages.join(". "), 400);
  }

  if ((err as any)?.name === "JsonWebTokenError") {
    error = new ApiError("Invalid token. Please login again.", 401);
  }

  if ((err as any)?.name === "TokenExpiredError") {
    error = new ApiError("Token expired. Please login again.", 401);
  }

  // ---- SEND RESPONSE (this is the important part you called out) ----
  if (process.env.NODE_ENV === "development") {
    res.status(error.statusCode).json({
      status: error.status,
      message: error.message,
      stack: error.stack,
    });
    return;
  }

  if (error.isOperational) {
    res.status(error.statusCode).json({
      status: error.status,
      message: error.message,
    });
    return;
  }

  res.status(500).json({
    status: "error",
    message: "Something went wrong",
  });
};