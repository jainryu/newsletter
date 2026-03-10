"use client";

import { useState } from "react";
import { ChatMessage } from "@/types";

export default function ChatPanel() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const send = async () => {
    if (!input.trim() || loading) return;

    const question = input.trim();
    setInput("");
    setMessages((m) => [...m, { role: "user", content: question }]);
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      const data = await res.json();
      setMessages((m) => [
        ...m,
        { role: "assistant", content: data.answer || data.error || "No response" },
      ]);
    } catch {
      setMessages((m) => [
        ...m,
        { role: "assistant", content: "Something went wrong." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-pink-50 rounded-2xl p-4 shadow-sm flex flex-col h-full">
      <h2 className="text-sm font-semibold text-pink-700 uppercase tracking-wider mb-3">
        Ask About Today&apos;s News
      </h2>

      <div className="flex-1 overflow-y-auto flex flex-col gap-2 mb-3 min-h-0">
        {messages.length === 0 && (
          <p className="text-xs text-pink-300 italic text-center mt-4">
            Ask anything about your newsletter…
          </p>
        )}
        {messages.map((m, i) => (
          <div
            key={i}
            className={`text-sm rounded-xl px-3 py-2 max-w-[90%] ${
              m.role === "user"
                ? "bg-pink-200 text-pink-900 self-end"
                : "bg-white text-gray-700 self-start shadow-sm"
            }`}
          >
            {m.content}
          </div>
        ))}
        {loading && (
          <div className="text-sm bg-white text-gray-400 rounded-xl px-3 py-2 self-start shadow-sm animate-pulse">
            Thinking…
          </div>
        )}
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Ask a question…"
          autoComplete="off"
          className="flex-1 text-sm rounded-xl border border-pink-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-pink-300 bg-white"
        />
        <button
          onClick={send}
          disabled={loading}
          className="text-sm bg-pink-400 hover:bg-pink-500 text-white rounded-xl px-3 py-2 transition-colors disabled:opacity-50"
        >
          →
        </button>
      </div>
    </div>
  );
}
