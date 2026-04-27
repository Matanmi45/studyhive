import { model, Schema, Types } from "mongoose";

export const authorProfileSchema = new Schema(
  {
    user: { type: Types.ObjectId, ref: "User", unique: true },

    bio: String,

    profileImage: String,

    expertise: [String],

    // 👇 content created
    books: [{ type: Types.ObjectId, ref: "Book" }],

    tutorials: [{ type: Types.ObjectId, ref: "Tutorial" }],

    // 👇 analytics
    totalViews: { type: Number, default: 0 },

    totalStudents: { type: Number, default: 0 },

    ratingAverage: { type: Number, default: 0 },

    isVerified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const AuthorProfile = model(
  "AuthorProfile",
  authorProfileSchema
);