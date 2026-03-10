"use client";

import { useState } from "react";
import { Schedule } from "@/types";

interface Props {
  schedule: Partial<Schedule>;
  onUpdate: (data: Partial<Schedule>) => Promise<void>;
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function ScheduleSettings({ schedule, onUpdate }: Props) {
  const [saving, setSaving] = useState(false);

  const update = async (patch: Partial<Schedule>) => {
    setSaving(true);
    await onUpdate({ ...schedule, ...patch });
    setSaving(false);
  };

  return (
    <div className="bg-blue-50 rounded-2xl p-4 shadow-sm">
      <h2 className="text-sm font-semibold text-blue-700 uppercase tracking-wider mb-3">
        Schedule
      </h2>

      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-gray-600">Enabled</span>
        <button
          onClick={() => update({ enabled: !schedule.enabled })}
          className={`relative w-10 h-6 rounded-full transition-colors ${
            schedule.enabled ? "bg-blue-400" : "bg-gray-300"
          }`}
        >
          <span
            className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${
              schedule.enabled ? "translate-x-4" : ""
            }`}
          />
        </button>
      </div>

      <div className="mb-3">
        <label className="text-xs text-gray-500 mb-1 block">Cadence</label>
        <div className="flex gap-2">
          {["daily", "weekly"].map((c) => (
            <button
              key={c}
              onClick={() => update({ cadence: c as "daily" | "weekly" })}
              className={`flex-1 text-sm rounded-xl py-1.5 transition-colors capitalize ${
                schedule.cadence === c
                  ? "bg-blue-400 text-white"
                  : "bg-white text-gray-600 border border-blue-200"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {schedule.cadence === "weekly" && (
        <div className="mb-3">
          <label className="text-xs text-gray-500 mb-1 block">Day</label>
          <div className="flex gap-1 flex-wrap">
            {DAYS.map((d, i) => (
              <button
                key={d}
                onClick={() => update({ dayOfWeek: i })}
                className={`text-xs rounded-lg px-2 py-1 transition-colors ${
                  schedule.dayOfWeek === i
                    ? "bg-blue-400 text-white"
                    : "bg-white text-gray-600 border border-blue-200"
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <label className="text-xs text-gray-500 mb-1 block">Hour (24h)</label>
        <input
          type="number"
          min={0}
          max={23}
          value={schedule.hour ?? 8}
          onChange={(e) => update({ hour: Number(e.target.value) })}
          className="w-full text-sm rounded-xl border border-blue-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-300 bg-white"
        />
      </div>

      {saving && <p className="text-xs text-blue-400 mt-2">Saving…</p>}
    </div>
  );
}
