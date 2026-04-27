import  { Schema, model } from "mongoose";
import { file } from "zod";
import { fa } from "zod/locales";

export const bookSchema = new Schema(
  {
    title: { type: String, required: true, unique: true, index: true, trim: true },

    slug: { type: String, unique: true, index: true },

    description: String,

    authors: [{ type: Schema.Types.ObjectId, ref: "AuthorProfile" }],

    coverImage: {
      photoUrl: { type: String, required: true },
      publicId: { type: String, required: true },
      thumbnailUrl: { type: String, required: false },
      blurDataUrl: { type: String, required: false },
    },

    pdfFile: {
      fileUrl: { type: String, required: true },
      publicId: { type: String, required: true },
      fileSize: { type: Number, required: true },
      
    },

    language: String,

    categories: String,
    tags: [String],

    // 👇 reading (always free)
    isFreeToRead: { type: Boolean, default: true },

    // 👇 monetization (download only)
    downloadPrice: Number,

    // 👇 content
    totalChapters: { type: Number, default: 1 },
    estimatedReadingTime: Number,


    // 👇 engagement
    viewsCount: { type: Number, default: 0 },
    ratingAverage: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },

    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
    },

    publishedAt: Date,
  },
  { timestamps: true }
);

export const Book = model("Book", bookSchema);