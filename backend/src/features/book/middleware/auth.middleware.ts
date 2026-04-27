// middleware/auth.middleware.ts
import { UserPayload } from "@/types/express";
import { Request, Response, NextFunction } from "express";
import { IBookFiles } from "../interfaces/book.interface";

export interface AuthenticatedRequest extends Request {
  user: UserPayload;
}

export const requireAuth = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!req.user) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  next();
};


export type BookFileRequest = Request & {
  files: IBookFiles;
};

export const requireBookFiles = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {

  if (!req.files || typeof req.files !== "object") {
    res.status(400).json({ message: "Files missing" });
    return;
  }

  const files = req.files as {
    [key: string]: Express.Multer.File[];
  };

  if (!files.coverphoto || !files.pdffile) {
    res.status(400).json({ message: "Cover or PDF missing" });
    return;
  }

  next();
};