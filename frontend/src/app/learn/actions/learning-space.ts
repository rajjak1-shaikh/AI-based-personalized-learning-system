"use server";

import { currentUser } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { LearningSpace } from "@/models/LearningSpace";
import fs from "fs";
import path from "path";

export async function createLearningSpaceAction(
  formData: FormData
): Promise<{ success: boolean; learningSpaceId?: string }> {
  const cUser = await currentUser();
  if (!cUser) throw new Error("Unauthorized");

  await connectDB();

  // ✅ keep existing user creation logic
  let user = await User.findOne({ clerkId: cUser.id });

  if (!user) {
    user = await User.create({
      clerkId: cUser.id,
      email: cUser.emailAddresses[0]?.emailAddress,
      firstName: cUser.firstName,
      lastName: cUser.lastName,
    });
  }

  const topic = formData.get("topic") as string;
  const file = formData.get("file") as File | null;

  if (!topic) {
    throw new Error("Topic is required");
  }

  let sourceFile = undefined;

  // ✅ handle optional uploaded file
  if (file && file.size > 0) {
    const buffer = Buffer.from(await file.arrayBuffer());
    const uploadDir = path.join(process.cwd(), "public/uploads");

    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const fileName = `${Date.now()}-${file.name}`;
    const filePath = path.join(uploadDir, fileName);

    fs.writeFileSync(filePath, buffer);

    sourceFile = {
      name: file.name,
      type: file.type,
      size: file.size,
      url: `/uploads/${fileName}`,
    };
  }

  const space = await LearningSpace.create({
    userId: user._id,
    topic,
    sourceFile,
  });

  return {
    success: true,
    learningSpaceId: space._id.toString(),
  };
}

// ✅ KEEP AS-IS (do not disturb)
export async function generateAudioAction(learningSpaceId: string) {
  // Placeholder for future audio generation logic
  return { success: true };
}
