import React from "react";
import { currentUser } from "@clerk/nextjs/server";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";

import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { LearningSpace } from "@/models/LearningSpace";

import { Button } from "@/components/ui/button";
import UploadedSources from "./_components/sources";
import Recommendations from "./_components/recommendations";
import AudioOverview from "./_components/audio-overview";
import Quiz from "./_components/quiz";
import SummaryNotes from "./_components/summary-notes";
import Mindmap from "./_components/mindmap";

interface PageProps {
  params: Promise<{ id: string }>;
}

export function generateMetadata() {
  return {
    title: "Learning Space",
    description: "AI-powered learning space",
  };
}

export default async function LearningSpacePage({ params }: PageProps) {
  // ✅ REQUIRED by Next.js App Router
  const { id: topicId } = await params;

  // 1️⃣ Auth
  const cUser = await currentUser();
  if (!cUser) redirect("/");

  // 2️⃣ DB
  await connectDB();

  // 3️⃣ User
  const user = await User.findOne({ clerkId: cUser.id });
  if (!user) redirect("/welcome");

  // 4️⃣ Learning Space (ownership check)
  const learningSpace = await LearningSpace.findOne({
    _id: topicId,
    userId: user._id,
  });

  if (!learningSpace) notFound();

  const formatDate = (date: Date) =>
    new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link href="/learn">
            <Button
              variant="ghost"
              className="mb-4 text-gray-600 hover:text-gray-900"
            >
              ← Back to Learning Spaces
            </Button>
          </Link>

          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold">
              📘
            </div>

            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {learningSpace.topic}
              </h1>
              <p className="text-gray-600">
                Created {formatDate(learningSpace.createdAt)}
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main */}
          <div className="lg:col-span-2 space-y-6">
            <SummaryNotes learningSpaceId={learningSpace._id.toString()} />

            <Mindmap
              learningSpaceId={learningSpace._id.toString()}
              mindmap={learningSpace.mindmap ?? null}
            />

            <Recommendations
              learningSpaceId={learningSpace._id.toString()}
            />
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <UploadedSources learningSpace={learningSpace} />

            <AudioOverview
              learningSpaceId={learningSpace._id.toString()}
              userId={user._id.toString()}
              audio_overview={learningSpace.audio_overview ?? null}
            />

            <Quiz
              learningSpaceId={learningSpace._id.toString()}
              isQuizGenerated={!!learningSpace.quiz?.length}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
