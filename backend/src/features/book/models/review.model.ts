import{ Schema, model } from "mongoose";

export const reviewSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User" },

    book: { type: Schema.Types.ObjectId, ref: "Book", index: true },

    rating: { type: Number, min: 1, max: 5 },

    comment: String,
  },
  { timestamps: true }
);

reviewSchema.index({ user: 1, book: 1 }, { unique: true });

export const Review = model("Review", reviewSchema);