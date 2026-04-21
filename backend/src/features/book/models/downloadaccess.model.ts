import { Schema, model} from "mongoose";

export const downloadAccessSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", index: true },

    book: { type: Schema.Types.ObjectId, ref: "Book", index: true },

    hasDownloadAccess: { type: Boolean, default: true },

    purchasedAt: { type: Date, default: Date.now },

    downloadCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

downloadAccessSchema.index({ user: 1, book: 1 }, { unique: true });

export const DownloadAccess = model(
  "DownloadAccess",
  downloadAccessSchema
);