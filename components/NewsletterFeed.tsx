"use client";

import { useState } from "react";
import { NewsletterEdition } from "@/types";
import NewsletterCard from "./NewsletterCard";

interface Props {
  editions: NewsletterEdition[];
  onGenerate: () => Promise<void>;
}

export default function NewsletterFeed({ editions, onGenerate }: Props) {
  const [generating, setGenerating] = useState(false);

  const handleGenerate = async () => {
    setGenerating(true);
    await onGenerate();
    setGenerating(false);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-800">Your Newsletter</h2>
        <button
          onClick={handleGenerate}
          disabled={generating}
          className="text-sm bg-purple-400 hover:bg-purple-500 text-white rounded-xl px-4 py-2 transition-colors disabled:opacity-50 flex items-center gap-2"
        >
          {generating ? (
            <>
              <span className="animate-spin">⟳</span> Generating…
            </>
          ) : (
            "✦ Generate Now"
          )}
        </button>
      </div>

      {editions.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <div className="text-5xl mb-4">📰</div>
          <p className="text-gray-500 text-sm">No editions yet.</p>
          <p className="text-gray-400 text-xs mt-1">
            Add some interests and hit &ldquo;Generate Now&rdquo;!
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4 overflow-y-auto pr-1 flex-1 min-h-0">
          {editions.map((e) => (
            <NewsletterCard key={e.id} edition={e} />
          ))}
        </div>
      )}
    </div>
  );
}
