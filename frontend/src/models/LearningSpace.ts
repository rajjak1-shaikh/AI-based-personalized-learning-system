import mongoose, { Schema, models } from "mongoose";

const LearningSpaceSchema = new Schema(
  {
    // Owner
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Core
    topic: {
      type: String,
      required: true,
      trim: true,
    },

    // Uploaded source file (PDF / Word)
    sourceFile: {
      name: { type: String },
      type: { type: String },
      size: { type: Number },
      url: { type: String }, // ✅ NEW (non-breaking)
    },

    // AI-generated content
    summaryNotes: {
      type: Array,
      default: [],
    },

    recommendations: {
      type: Array,
      default: [],
    },

    quiz: {
      type: Array,
      default: [],
    },

    mindmap: {
      type: String,
      default: null,
    },

    audio_overview: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

export const LearningSpace =
  models.LearningSpace ||
  mongoose.model("LearningSpace", LearningSpaceSchema);
