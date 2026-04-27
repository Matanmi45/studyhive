import { ApiError } from "./apiError";

export class MulterFileTypeError extends ApiError {
  constructor(message: string) {
    super(message, 400);
    this.name = "MulterFileTypeError";
  }
}