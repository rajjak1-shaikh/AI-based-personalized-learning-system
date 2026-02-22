import mongoose, { Schema, models } from "mongoose";

const UserSchema = new Schema(
  {
    clerkId: { type: String, required: true, unique: true },
    email: { type: String, required: true },
    firstName: String,
    lastName: String,
  },
  { timestamps: true }
);

export const User = models.User || mongoose.model("User", UserSchema);
