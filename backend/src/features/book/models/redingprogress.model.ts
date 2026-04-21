import mongoose, { Schema } from "mongoose";

export const readingProgressSchema = new mongoose.Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", index: true },

    book: { type: Schema.Types.ObjectId, ref: "Book", index: true },

    currentChapter: Number,

    progress: Number, // %

    lastReadAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const ReadingProgress = mongoose.model(
  "ReadingProgress",
  readingProgressSchema
);