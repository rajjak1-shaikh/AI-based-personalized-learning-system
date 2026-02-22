"use client";

import React, { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type SummaryNote = {
  title: string;
  content: string; // markdown
};

export default function SummaryNotes({
  learningSpaceId,
}: {
  learningSpaceId: string;
}) {
  const [notes, setNotes] = useState<SummaryNote[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadNotes() {
      try {
        const res = await fetch(
          `/api/summary-notes/${learningSpaceId}`
        );
        const data = await res.json();
        setNotes(data.summaryNotes);
      } catch (err) {
        console.error("Failed to load summary notes", err);
      } finally {
        setLoading(false);
      }
    }

    loadNotes();
  }, [learningSpaceId]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Summary Notes</CardTitle>
      </CardHeader>

      <CardContent className="space-y-6">
        {loading ? (
          <p className="text-gray-500">Loading summary notes…</p>
        ) : notes.length === 0 ? (
          <p className="text-gray-600">
            Summary notes will appear once generated.
          </p>
        ) : (
          notes.map((note, index) => (
            <div key={index} className="prose max-w-none">
              <h3 className="font-semibold mb-2">{note.title}</h3>
              <ReactMarkdown>{note.content}</ReactMarkdown>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
