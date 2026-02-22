import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { LearningSpace } from "@/models/LearningSpace";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ learningSpaceId: string }> }
) {
  const { learningSpaceId } = await params;

  await connectDB();

  const space = await LearningSpace.findById(learningSpaceId).select(
    "recommendations"
  );

  return NextResponse.json({
    recommendations: space?.recommendations ?? [],
  });
}
