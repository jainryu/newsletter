"use client";

import { useState } from "react";
import { NewsletterEdition } from "@/types";
import ArticleCard from "./ArticleCard";

export default function NewsletterCard({ edition }: { edition: NewsletterEdition }) {
  const [expanded, setExpanded] = useState(false);

  const dateStr = new Date(edition.createdAt).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="bg-amber-50 rounded-2xl p-4 shadow-sm border border-amber-100">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold text-amber-800">{dateStr}</h3>
        <span className="text-xs text-amber-600 bg-amber-100 rounded-full px-2 py-0.5">
          {edition.articles.length} articles
        </span>
      </div>
      <p className="text-sm text-gray-600 leading-relaxed mb-3">{edition.summary}</p>

      {expanded && (
        <div className="flex flex-col gap-2 mb-3">
          {edition.articles.map((a) => (
            <ArticleCard key={a.id} article={a} />
          ))}
        </div>
      )}

      <button
        onClick={() => setExpanded(!expanded)}
        className="text-xs text-amber-600 hover:text-amber-800 transition-colors"
      >
        {expanded ? "Show less ↑" : `See all articles ↓`}
      </button>
    </div>
  );
}
