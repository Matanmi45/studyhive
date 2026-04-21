import { Schema, model} from "mongoose";

export const offlineDownloadSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", index: true },

    book: { type: Schema.Types.ObjectId, ref: "Book", index: true },

    // 👇 access control
    isDownloaded: { type: Boolean, default: true },

    // 👇 tracking
    downloadedAt: { type: Date, default: Date.now },

    device: {
      browser: String,
      os: String,
      deviceType: String,
    },

    // 👇 optional limits
    downloadCount: { type: Number, default: 1 },

    // 👇 security
    lastAccessedAt: Date,
  },
  { timestamps: true }
);

// prevent duplicate downloads per user/book
offlineDownloadSchema.index({ user: 1, book: 1 }, { unique: true });

export const OfflineDownload = model(
  "OfflineDownload",
  offlineDownloadSchema
);