import mongoose, { Schema } from "mongoose";

export const userSessionSchema = new mongoose.Schema({

    user: { type: Schema.Types.ObjectId, ref: "User", index: true },

    sessionId: { type: String, required: true, unique: true },

    refreshTokenHash: { type: String, required: true },

    device: {
      browser: String,
      os: String,
      deviceType: String,
    },

    ip: String,

    location: {
      country: String,
      city: String,
    },

    lastActive: { type: Date, default: Date.now },

    isSuspicious: { type: Boolean, default: false },

    expiresAt: Date,
});

export const UserSession = mongoose.model('UserSession', userSessionSchema);