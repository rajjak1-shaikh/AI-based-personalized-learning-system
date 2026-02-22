import { NextResponse } from "next/server";
import { currentUser } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { LearningSpace } from "@/models/LearningSpace";
import fs from "fs";
import path from "path";

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();

  const dbUser = await User.findOne({ clerkId: user.id });
  if (!dbUser) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const formData = await req.formData();
  const topic = formData.get("topic") as string;
  const file = formData.get("file") as File | null;

  if (!topic) {
    return NextResponse.json({ error: "Topic required" }, { status: 400 });
  }

  const sources = [];

  if (file) {
    const buffer = Buffer.from(await file.arrayBuffer());
    const uploadDir = path.join(process.cwd(), "public/uploads");

    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const fileName = `${Date.now()}-${file.name}`;
    const filePath = path.join(uploadDir, fileName);

    fs.writeFileSync(filePath, buffer);

    sources.push({
      name: file.name,
      url: `/uploads/${fileName}`,
      type: file.type,
    });
  }

  const learningSpace = await LearningSpace.create({
    userId: dbUser._id,
    topic,
    sources,
  });

  return NextResponse.json(learningSpace);
}
