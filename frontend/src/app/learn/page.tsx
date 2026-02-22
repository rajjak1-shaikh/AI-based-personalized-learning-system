import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { LearningSpace } from "@/models/LearningSpace";
import LearningSpacesManager from "./_components/LearningSpacesManager";

export default async function LearnPage() {
  const cUser = await currentUser();
  if (!cUser) redirect("/");

  await connectDB();

  let user = await User.findOne({ clerkId: cUser.id });

  if (!user) {
    user = await User.create({
      clerkId: cUser.id,
      email: cUser.emailAddresses[0]?.emailAddress,
      firstName: cUser.firstName,
      lastName: cUser.lastName,
    });
  }

  // ✅ IMPORTANT FIX: use .lean()
  const spaces = await LearningSpace.find({ userId: user._id })
    .sort({ createdAt: -1 })
    .lean();

  // ✅ CONVERT ObjectId + Date → plain values
  const learningSpaces = spaces.map((space) => ({
    _id: space._id.toString(),
    topic: space.topic,
    createdAt: space.createdAt.toISOString(),
  }));

  return (
    <LearningSpacesManager learningSpaces={learningSpaces} />
  );
}
