// controllers/book.controller.ts
import {  NextFunction, Request, Response } from "express";
import { BookService } from "../services/book.service";
import { CreateBookInput } from "../schemas/book.schema";
import { AuthenticatedRequest} from "../middleware/auth.middleware";
import { IBookFiles } from "../interfaces/book.interface";
import { ApiResponse } from "@/lib/utils/apiResponse";
import { mapBookResponse } from "../book.mapper";

type Params = { id: string };

export class BookController {

  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const authReq = req as AuthenticatedRequest;
      const files = req.files as unknown as IBookFiles;
      const body = req.body as CreateBookInput;

      const book = await BookService.createBook(
        body,
        files,
        authReq.user.userId
      );

      res.status(201).json(new ApiResponse(201, mapBookResponse(book), "Book created"));

    } catch (e) {
      next(e);
    }
  }

  static async get(req: Request<Params>, res: Response, next: NextFunction) {
    try {
      const book = await BookService.getBook(req.params.id);

      if (!book) {
        return res.status(404).json(new ApiResponse(404, "Book not found"));
      }

      res.status(200).json(new ApiResponse(200, mapBookResponse(book), "Book found"));

    } catch (e) {
      next(e);
    }
  }

  static async delete(req: Request<Params>, res: Response, next: NextFunction) {
    try {
      const authReq = req as AuthenticatedRequest;

      await BookService.deleteBook(req.params.id, authReq.user.userId);

      res.status(200).json(new ApiResponse(200, "Book deleted"));

    } catch (e) {
      next(e);
    }
  }

  static async update(req: Request<Params>, res: Response, next: NextFunction) {
    try {
      const authReq = req as AuthenticatedRequest;
      const files = req.files as IBookFiles | undefined;

      const book = await BookService.updateBook(
        req.params.id,
        req.body,
        files,
        authReq.user.userId
      );

      res.status(200).json(new ApiResponse(200, mapBookResponse(book), "Book updated"));

    } catch (e) {
      next(e);
    }
  }
}