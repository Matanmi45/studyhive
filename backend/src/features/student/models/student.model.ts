import mongoose, { Schema } from "mongoose";

export const learnerProfileSchema = new mongoose.Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", unique: true },

    enrolledBooks: [{ type: Schema.Types.ObjectId, ref: "Book" }],

    completedBooks: [{ type: Schema.Types.ObjectId, ref: "Book" }],

    // 👇 engagement
    totalReadingTime: { type: Number, default: 0 }, // minutes

    bookmarks: [
      {
        book: { type: Schema.Types.ObjectId, ref: "Book" },
        chapter: { type: Schema.Types.ObjectId, ref: "Chapter" },
      },
    ],
  },
  { timestamps: true }
);

export const LearnerProfile = mongoose.model(
  "LearnerProfile",
  learnerProfileSchema
);