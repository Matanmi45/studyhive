// services/book.service.ts
import { User } from "@/features/user/models/user.model";
import { Book } from "../models/book.model";
import { v2 as cloudinary } from "cloudinary";
import { Review } from "../models/review.model";
import { AuthorProfile } from "@/features/instructor/models/instructor.model";
import { uploadBuffer } from "./cloudinary.service";
import mongoose from "mongoose";
import { IBookFiles } from "../interfaces/book.interface";
import { generateBlurPlaceholder, processCoverImage } from "@/lib/sharp";

export class BookService {

  static async createBook(data: any, files: IBookFiles, userId: string) {
    const user = await User.findById(userId);

    if (!user || user.role !== "instructor") {
      throw new Error("Only instructors can create books");
    }

    const mainAuthor = await AuthorProfile.findOne({ user: user._id });

    if (!mainAuthor || !mainAuthor.isVerified) {
      throw new Error("Author not verified");
    }

    // resolve authors
    const authors: string[] = await Promise.all(
      data.authors.map(async (identifier: string) => {
        const foundUser = await User.findOne({
          $or: [{ email: identifier }, { username: identifier }],
        });

        if (!foundUser) throw new Error(`Author ${identifier} not found`);

        const profile = await AuthorProfile.findOne({ user: foundUser._id });

        if (!profile || !profile.isVerified) {
          throw new Error(`Author ${identifier} not verified`);
        }

        return profile._id.toString();
      })
    );

    const bookId = new mongoose.Types.ObjectId();
    const folder = `books/${bookId}`;

    if (!files.coverphoto) {
      throw new Error("Cover photo is required");
    }

    const { optimized, thumbnail } = await processCoverImage(
      files.coverphoto[0].buffer
    );

    const blurDataUrl = await generateBlurPlaceholder(
        files.coverphoto[0].buffer
      );

    // upload cover
    const coverMain = await uploadBuffer(
        optimized,
        `${folder}/cover`,
        "original",
        "image"
      );

      // upload thumbnail
    const coverThumb = await uploadBuffer(
        thumbnail,
        `${folder}/cover`,
        "thumbnail",
        "image"
      );

    if (!files.pdffile) {
      throw new Error("PDF file is required");
    }

    // upload pdf
    const pdf = await uploadBuffer(
      files.pdffile[0].buffer,
      folder,
      "pdffile",
      "raw"
    );

    const book = await Book.create({
        _id: bookId,
        ...data,
        authors,
        coverImage: {
            photoUrl: coverMain.secure_url,
            publicId: coverMain.public_id,
            thumbnailUrl: coverThumb.secure_url, 
            blurDataUrl,
        },
        pdfFile: {
            fileUrl: pdf.secure_url,
            publicId: pdf.public_id,
            fileSize: pdf.bytes,
        },
    });

    return book;
  }

  static async getBook(id: string) {
    return Book.findById(id).populate("authors");
  }

  static async deleteBook(id: string, userId: string) {
    const user = await User.findById(userId);

    if (!user || user.role !== "instructor") {
      throw new Error("Unauthorized");
    }

    const book = await Book.findById(id);
    if (!book) throw new Error("Book not found");

    if (book.coverImage?.publicId) {
    await cloudinary.uploader.destroy(book.coverImage.publicId);
    }

    if (book.pdfFile?.publicId) {
    await cloudinary.uploader.destroy(book.pdfFile.publicId, {
        resource_type: "raw",
    });
    }

    await book.deleteOne();
  }

  static async updateBook(id: string, data: any, files: any, userId: string) {
    const user = await User.findById(userId);

    if (!user || user.role !== "instructor") {
      throw new Error("Unauthorized");
    }

    const book = await Book.findById(id);
    if (!book) throw new Error("Book not found");


    const folder = `books/${book._id}`;

    // replace cover if exists
    if (files?.coverphoto && book.coverImage?.publicId) {
      await cloudinary.uploader.destroy(book.coverImage.publicId);

      const { optimized, thumbnail } = await processCoverImage(
        files.coverphoto[0].buffer
      );

      const coverMain = await uploadBuffer(
        optimized,
        `${folder}/cover`,
        "original",
        "image"
      );

      const coverThumb = await uploadBuffer(
        thumbnail,
        `${folder}/cover`,
        "thumbnail",
        "image"
      );

      book.coverImage = {
        photoUrl: coverMain.secure_url,
        publicId: coverMain.public_id,
        thumbnailUrl: coverThumb.secure_url,
      };
    }

    // replace pdf if exists
    if (files?.pdffile && book.pdfFile?.publicId) {
      await cloudinary.uploader.destroy(book.pdfFile.publicId, {
        resource_type: "raw",
      });

      const pdf = await uploadBuffer(
        files.pdffile[0].buffer,
        folder,
        "pdffile",
        "raw"
      );

      book.pdfFile = {
        fileUrl: pdf.secure_url,
        publicId: pdf.public_id,
        fileSize: pdf.bytes,
      };
    }

    Object.assign(book, data);

    await book.save();

    return book;
  }

  static async calculateRatings(bookId: string) {
    const stats = await Review.aggregate([
      { $match: { book: bookId } },
      {
        $group: {
          _id: "$book",
          avg: { $avg: "$rating" },
          count: { $sum: 1 },
        },
      },
    ]);

    await Book.findByIdAndUpdate(bookId, {
      ratingAverage: stats[0]?.avg || 0,
      ratingCount: stats[0]?.count || 0,
    });
  }
}