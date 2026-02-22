"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface CreateSpaceButtonProps {
  onCreateSpace: (spaceData: {
    topic: string;
    pdfFile?: File;
    audioFile?: File;
  }) => void;
}

export default function CreateSpaceButton({
  onCreateSpace,
}: CreateSpaceButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [topicName, setTopicName] = useState("");
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topicName.trim()) return;

    setIsLoading(true);
    try {
      await onCreateSpace({
        topic: topicName.trim(),
        pdfFile: pdfFile || undefined,
        audioFile: audioFile || undefined,
      });

      setTopicName("");
      setPdfFile(null);
      setAudioFile(null);
      setIsOpen(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePdfUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (!allowedTypes.includes(file.type)) {
      alert("Only PDF or Word files are allowed");
      e.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      alert("File size must be less than 10MB");
      e.target.value = "";
      return;
    }

    setPdfFile(file);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          size="lg"
          className="bg-gradient-to-r from-blue-500 to-purple-600 text-white"
        >
          + Create New Learning Space
        </Button>
      </DialogTrigger>

      {/* ✅ overflow-x-hidden prevents horizontal spill */}
      <DialogContent className="sm:max-w-md overflow-x-hidden">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Create Learning Space</DialogTitle>
            <DialogDescription>
              Start a new learning journey by creating a dedicated space.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Topic */}
            <div className="space-y-2">
              <Label>Topic Name *</Label>
              <Input
                value={topicName}
                onChange={(e) => setTopicName(e.target.value)}
                required
                className="w-full max-w-full"
              />
            </div>

            {/* File Upload */}
            <div className="space-y-2">
              <Label>Upload PDF / Word (Optional)</Label>

              <div className="border-2 border-dashed rounded-lg p-3">
                {pdfFile ? (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm truncate max-w-[200px]">
                      {pdfFile.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPdfFile(null)}
                      className="text-red-500"
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <label className="cursor-pointer text-sm text-gray-600">
                    Click to upload file (PDF / Word)
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handlePdfUpload}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              Create Space
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
