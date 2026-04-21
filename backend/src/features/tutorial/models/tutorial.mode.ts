import { Schema, model} from "mongoose";

export const tutorialSchema = new Schema(
  {
    book: { type: Schema.Types.ObjectId, ref: "Book", index: true },

    author: { type: Schema.Types.ObjectId, ref: "Author" },

    title: { type: String, required: true },

    description: String,

    type: {
      type: String,
      enum: ["live", "recorded"],
      default: "live",
    },

    // 👇 live session
    scheduledAt: Date,
    duration: Number, // minutes

    // 👇 WebRTC / mediasoup config placeholder
    streamConfig: {
      maxParticipants: Number,
      isInteractive: Boolean,
    },

    // 👇 access
    isFree: { type: Boolean, default: true },
    price: Number,

    attendeesCount: { type: Number, default: 0 },

    // 👇 recording fallback
    recordingUrl: String,

    status: {
      type: String,
      enum: ["scheduled", "live", "ended"],
      default: "scheduled",
    },
  },
  { timestamps: true }
);

export const Tutorial = model("Tutorial", tutorialSchema);