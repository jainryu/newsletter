"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Interest, Schedule, NewsletterEdition } from "@/types";
import InterestPanel from "@/components/InterestPanel";
import ScheduleSettings from "@/components/ScheduleSettings";
import NewsletterFeed from "@/components/NewsletterFeed";
import ChatPanel from "@/components/ChatPanel";

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [interests, setInterests] = useState<Interest[]>([]);
  const [schedule, setSchedule] = useState<Partial<Schedule>>({ cadence: "daily", hour: 8, enabled: true });
  const [editions, setEditions] = useState<NewsletterEdition[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  const loadData = useCallback(async () => {
    const [intRes, schedRes, edRes] = await Promise.all([
      fetch("/api/interests"),
      fetch("/api/schedule"),
      fetch("/api/newsletters"),
    ]);
    if (intRes.ok) setInterests(await intRes.json());
    if (schedRes.ok) setSchedule(await schedRes.json());
    if (edRes.ok) setEditions(await edRes.json());
  }, []);

  useEffect(() => {
    if (status === "authenticated") loadData();
  }, [status, loadData]);

  const addInterest = async (label: string) => {
    const res = await fetch("/api/interests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ label }),
    });
    if (res.ok) {
      const interest = await res.json();
      setInterests((prev) => [...prev, interest]);
    }
  };

  const deleteInterest = async (id: string) => {
    await fetch(`/api/interests/${id}`, { method: "DELETE" });
    setInterests((prev) => prev.filter((i) => i.id !== id));
  };

  const updateSchedule = async (data: Partial<Schedule>) => {
    const res = await fetch("/api/schedule", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (res.ok) setSchedule(await res.json());
  };

  const generateNewsletter = async () => {
    setError("");
    const res = await fetch("/api/newsletters/generate", { method: "POST" });
    if (res.ok) {
      const edition = await res.json();
      setEditions((prev) => [edition, ...prev]);
    } else {
      const data = await res.json();
      setError(data.error || "Generation failed");
    }
  };

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-400 animate-pulse text-sm">Loading…</div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl">📰</span>
          <span className="font-bold text-gray-800 text-lg">NewsletterAI</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500">{session?.user?.email}</span>
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
          >
            Sign out
          </button>
        </div>
      </header>

      {error && (
        <div className="bg-red-50 border-b border-red-100 px-6 py-2 text-sm text-red-600 text-center">
          {error}
          <button onClick={() => setError("")} className="ml-2 text-red-400">✕</button>
        </div>
      )}

      {/* Main layout */}
      <div className="flex-1 flex overflow-hidden p-4 gap-4 max-w-7xl mx-auto w-full">
        {/* Sidebar */}
        <aside className="w-56 shrink-0 flex flex-col overflow-y-auto gap-4">
          <InterestPanel
            interests={interests}
            onAdd={addInterest}
            onDelete={deleteInterest}
          />
          <ScheduleSettings schedule={schedule} onUpdate={updateSchedule} />
        </aside>

        {/* Feed */}
        <main className="flex-1 overflow-y-auto">
          <NewsletterFeed editions={editions} onGenerate={generateNewsletter} />
        </main>

        {/* Chat */}
        <aside className="w-72 shrink-0 flex flex-col overflow-hidden">
          <ChatPanel />
        </aside>
      </div>
    </div>
  );
}
