import { Request } from "express";

export interface ICreateBook {
  title: string;
  slug: string;
  description?: string;
  authors: string[]; // usernames or emails
  categories: string;
  downloadPrice?: number;
  totalChapters: number;
}

export interface IBookFiles extends Request {
  coverphoto?: Express.Multer.File[];
  pdffile?: Express.Multer.File[];
}