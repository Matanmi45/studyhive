import { Request, Response, NextFunction } from "express";

export class ApiError extends Error {
  public statusCode: number;
  public status: "fail" | "error";
  public isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);

    this.statusCode = statusCode;
    this.status =
      statusCode >= 400 && statusCode < 500 ? "fail" : "error";

    this.isOperational = true;

    // Fix prototype chain (important for instanceof)
    Object.setPrototypeOf(this, new.target.prototype);

    // Capture stack trace
    Error.captureStackTrace(this, this.constructor);
  }
}


export class ErrorHandler {
  // --------------------
  // Dev Error Response
  // --------------------
  private static sendDevError(res: Response, error: ApiError): void {
    res.status(error.statusCode).json({
      status: error.status,
      message: error.message,
      stack: error.stack,
      error,
    });
  }

  // --------------------
  // Prod Error Response
  // --------------------
  private static sendProdError(res: Response, error: ApiError): void {
    if (error.isOperational) {
      res.status(error.statusCode).json({
        status: error.status,
        message: error.message,
      });
    } else {
      res.status(500).json({
        status: "error",
        message: "Something went wrong. Please try again later!",
      });
    }
  }

  // --------------------
  // Specific Error Handlers
  // --------------------

  private static handleCastError(error: any): ApiError {
    return new ApiError(
      `Invalid value '${error.value}' for property '${error.path}'.`,
      400
    );
  }

  private static handleDuplicateKey(error: any): ApiError {
    const field = Object.keys(error.keyValue)[0];
    const value = error.keyValue[field];

    return new ApiError(
      `A document with field '${field}' and value '${value}' already exists.`,
      400
    );
  }

  private static handleValidationError(error: any): ApiError {
    const errors = Object.values(error.errors).map(
      (val: any) => val.message
    );

    return new ApiError(
      `Invalid input data: ${errors.join(". ")}`,
      400
    );
  }

  private static handleJwtError(): ApiError {
    return new ApiError(
      "Access token is not valid. Please login again.",
      401
    );
  }

  private static handleTokenExpiredError(): ApiError {
    return new ApiError(
      "Access token has expired. Please login again.",
      401
    );
  }

  // --------------------
  // Main Middleware
  // --------------------
  public static globalErrorHandler(
    error: any,
    req: Request,
    res: Response,
    next: NextFunction
  ): void {
    error.statusCode = error.statusCode || 500;
    error.status = error.status || "error";

    if (process.env.NODE_ENV === "development") {
      return this.sendDevError(res, error);
    }

    // Clone error safely
    let appError: ApiError = Object.assign(
      new ApiError(error.message, error.statusCode),
      error
    );

    if (error.name === "CastError") {
      appError = this.handleCastError(error);
    }

    if (error.code === 11000) {
      appError = this.handleDuplicateKey(error);
    }

    if (error.name === "ValidationError") {
      appError = this.handleValidationError(error);
    }

    if (error.name === "JsonWebTokenError") {
      appError = this.handleJwtError();
    }

    if (error.name === "TokenExpiredError") {
      appError = this.handleTokenExpiredError();
    }

    this.sendProdError(res, appError);
  }
}

//export const errorHandler: ErrorHandler = new ErrorHandler();

