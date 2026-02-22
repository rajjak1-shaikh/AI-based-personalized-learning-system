"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, Clock, Trophy } from "lucide-react";
import { useRouter } from "next/navigation";

interface QuizProps {
  learningSpaceId: string;
  isQuizGenerated: boolean;
}

export default function Quiz({
  learningSpaceId,
  isQuizGenerated,
}: QuizProps) {
  const router = useRouter();

  if (!isQuizGenerated) {
    return (
      <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Quiz
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600">
            Quiz will be available once generation is complete.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-yellow-500" />
          Quiz Ready
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        <p className="text-gray-700">
          🎯 Test your understanding with an AI-generated quiz based on this
          learning space.
        </p>

        <Button
          onClick={() => router.push(`/learn/${learningSpaceId}/quiz`)}
          className="w-full bg-indigo-600 hover:bg-indigo-700"
        >
          <CheckCircle className="w-4 h-4 mr-2" />
          Start Quiz
        </Button>
      </CardContent>
    </Card>
  );
}
