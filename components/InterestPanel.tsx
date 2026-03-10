"use client";

import { useState } from "react";
import { Interest } from "@/types";

interface Props {
  interests: Interest[];
  onAdd: (label: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export default function InterestPanel({ interests, onAdd, onDelete }: Props) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAdd = async () => {
    if (!input.trim()) return;
    setLoading(true);
    await onAdd(input.trim());
    setInput("");
    setLoading(false);
  };

  return (
    <div className="bg-purple-50 rounded-2xl p-4 shadow-sm">
      <h2 className="text-sm font-semibold text-purple-700 uppercase tracking-wider mb-3">
        Interests
      </h2>
      <div className="flex flex-col gap-2 mb-3">
        {interests.length === 0 && (
          <p className="text-xs text-purple-400 italic">No interests yet</p>
        )}
        {interests.map((i) => (
          <div
            key={i.id}
            className="flex items-center justify-between bg-white rounded-xl px-3 py-2 shadow-sm"
          >
            <span className="text-sm text-gray-700">{i.label}</span>
            <button
              onClick={() => onDelete(i.id)}
              className="text-xs text-red-400 hover:text-red-600 transition-colors"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          placeholder="Add interest…"
          autoComplete="off"
          className="flex-1 min-w-0 text-sm rounded-xl border border-purple-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-300 bg-white"
        />
        <button
          onClick={handleAdd}
          disabled={loading}
          className="text-sm bg-purple-400 hover:bg-purple-500 text-white rounded-xl px-3 py-2 transition-colors disabled:opacity-50"
        >
          +
        </button>
      </div>
    </div>
  );
}
