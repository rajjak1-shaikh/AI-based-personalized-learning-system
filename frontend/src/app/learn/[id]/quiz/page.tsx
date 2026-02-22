import React from "react";
// using MongoDB client instead of Supabase
import { createClient } from "@/utils/mongodb";
import { currentUser } from "@clerk/nextjs/server";
import { redirect, notFound } from "next/navigation";
import QuizSection from "./_components/quiz-section";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { id: topicId } = await params;

  return {
    title: `Quiz - Learning Space ${topicId}`,
    description: `Take a quiz for your learning space`,
  };
}

export default async function QuizPage({ params }: PageProps) {
  const { id: topicId } = await params;

  // Get the current user
  const cUser = await currentUser();
  if (!cUser) {
    redirect("/");
  }

  const db = await createClient();

  // Get user from database
  const user = await db.collection("users").findOne({ sub: cUser?.id });
  if (!user) {
    redirect("/welcome");
  }

  // Fetch the specific learning space
  const learningSpace = await db
    .collection("learning_space")
    .findOne({ id: topicId });

  if (!learningSpace) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50">
      <div className="container mx-auto px-4 py-8">
        {/* Quiz Content */}
        <QuizSection quizData={learningSpace.quiz} />
      </div>
    </div>
  );
}
