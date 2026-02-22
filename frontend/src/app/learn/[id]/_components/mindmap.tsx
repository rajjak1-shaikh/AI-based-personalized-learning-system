/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, RefreshCw } from "lucide-react";

interface MindmapProps {
  learningSpaceId: string;
  mindmap: string | null;
}

export default function Mindmap({ mindmap }: MindmapProps) {
  const [mindmapUrl] = useState<string | null>(mindmap);
  const isGenerating = !mindmapUrl;

  const handleDownload = () => {
    if (mindmapUrl) {
      window.open(mindmapUrl, "_blank");
    }
  };

  return (
    <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg flex items-center justify-center">
              <RefreshCw className="w-4 h-4 text-white" />
            </div>
            Concept Mind Map
          </div>

          {!isGenerating && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDownload}
              className="text-purple-600 hover:text-purple-700 hover:bg-purple-100"
            >
              <Download className="w-4 h-4" />
            </Button>
          )}
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        {!isGenerating ? (
          <>
            {mindmapUrl && (
              <div className="bg-white rounded-lg p-4 border border-purple-200">
                <img
                  src={mindmapUrl}
                  alt="mindmap"
                  className="w-full h-auto rounded-lg shadow-sm"
                />
              </div>
            )}

            <div className="bg-white rounded-lg p-3 border border-purple-200">
              <p className="text-sm text-gray-600">
                🧠 AI-generated visual mind map showing relationships between
                key concepts.
              </p>
            </div>
          </>
        ) : (
          <div className="bg-white rounded-lg p-6 min-h-[400px] flex items-center justify-center">
            <p className="text-gray-500 text-center">
              Mind map will appear once generation is complete.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
