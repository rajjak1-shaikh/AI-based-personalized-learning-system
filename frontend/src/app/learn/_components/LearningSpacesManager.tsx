"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import CreateSpaceButton from "./CreateSpaceButton";
import LearningSpacesList from "./LearningSpacesList";
import { createLearningSpaceAction } from "../actions/learning-space";
import { LearningSpace } from "@/types/learning-space";

interface LearningSpacesManagerProps {
  learningSpaces: LearningSpace[];
}

export default function LearningSpacesManager({
  learningSpaces,
}: LearningSpacesManagerProps) {
  const [spaces, setSpaces] = useState<LearningSpace[]>(learningSpaces);
  const router = useRouter();

  const handleCreateSpace = async (spaceData: {
    topic: string;
    pdfFile?: File;
  }) => {
    try {
      const formData = new FormData();
      formData.append("topic", spaceData.topic);

      if (spaceData.pdfFile) {
        formData.append("file", spaceData.pdfFile);
      }

      const response = await createLearningSpaceAction(formData);

      if (!response?.success || !response.learningSpaceId) {
        throw new Error("Failed to create learning space");
      }

      const newSpace: LearningSpace = {
        _id: response.learningSpaceId,
        topic: spaceData.topic,
        createdAt: new Date().toISOString(),
      };

      setSpaces((prev) => [newSpace, ...prev]);
      router.push(`/learn/${response.learningSpaceId}`);
    } catch (error) {
      console.error("Error creating learning space:", error);
      alert("Failed to create learning space");
    }
  };

  const handleSpaceClick = (id: string) => {
    router.push(`/learn/${id}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="max-w-7xl mx-auto py-8 px-4">
        <div className="flex justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Learning Spaces</h1>
            <p className="text-gray-600">
              Create and manage your learning topics
            </p>
          </div>
          <CreateSpaceButton onCreateSpace={handleCreateSpace} />
        </div>

        <LearningSpacesList
          spaces={spaces}
          onSpaceClick={handleSpaceClick}
        />
      </div>
    </div>
  );
}
