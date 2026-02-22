import mongoose, { Schema, models } from "mongoose";

const StudentProfileSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    gradeLevel: String,
    language: String,
    gender: String,
  },
  { timestamps: true }
);

export const StudentProfile =
  models.StudentProfile ||
  mongoose.model("StudentProfile", StudentProfileSchema);
