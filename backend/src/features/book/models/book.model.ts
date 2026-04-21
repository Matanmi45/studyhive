import  { Schema, model } from "mongoose";

export const bookSchema = new Schema(
  {
    title: { type: String, required: true, unique: true, index: true, trim: true },

    slug: { type: String, unique: true, index: true },

    description: String,

    authors: [{ type: Schema.Types.ObjectId, ref: "AuthorProfile" }],

    coverImage: String,

    language: String,

    categories: [String],
    tags: [String],

    // 👇 reading (always free)
    isFreeToRead: { type: Boolean, default: true },

    // 👇 monetization (download only)
    downloadPrice: Number,

    // 👇 content
    totalChapters: { type: Number, default: 0 },
    estimatedReadingTime: Number,

    // 👇 tutorial
    hasTutorial: { type: Boolean, default: false },
    tutorial: [{ type: Schema.Types.ObjectId, ref: "Tutorial" }],

    // 👇 multiple tutorials
    //tutorials: [{ type: Schema.Types.ObjectId, ref: "Tutorial" }],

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