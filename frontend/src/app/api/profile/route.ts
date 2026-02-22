import { NextResponse } from "next/server";
import { currentUser } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { StudentProfile } from "@/models/StudentProfile";

export async function POST(req: Request) {
  const cUser = await currentUser();
  if (!cUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  await connectDB();

  const user = await User.findOne({ clerkId: cUser.id });
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const profile = await StudentProfile.findOneAndUpdate(
    { userId: user._id },
    { ...body, userId: user._id },
    { upsert: true, new: true }
  );

  return NextResponse.json(profile);
}
