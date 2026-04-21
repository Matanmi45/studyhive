import { Schema, model} from "mongoose";

export const chapterSchema = new Schema(
  {
    book: { type: Schema.Types.ObjectId, ref: "Book", index: true },

    title: { type: String, required: true },

    content: { type: String, required: true }, // HTML/Markdown

    order: { type: Number, required: true },

    isPreview: { type: Boolean, default: false },
  },
  { timestamps: true }
);

chapterSchema.index({ book: 1, order: 1 });

export const Chapter = model("Chapter", chapterSchema);