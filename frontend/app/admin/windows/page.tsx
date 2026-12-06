"use client";

import React, { useEffect, useState } from "react";
import { StaffShell } from "@/components/staff/StaffShell";
import { AdminNavigation } from "@/components/staff/AdminNavigation";
import { WindowsApi } from "@/lib/api/windows";
import { ApiError } from "@/lib/api/client";
import { RegistrationWindow } from "@/types";
import { IconCalendar } from "@/components/staff/icons";

const MONTHS: Record<string, number> = {
  Jan: 0,
  Feb: 1,
  Mar: 2,
  Apr: 3,
  May: 4,
  Jun: 5,
  Jul: 6,
  Aug: 7,
  Sep: 8,
  Oct: 9,
  Nov: 10,
  Dec: 11,
};

function parseDate(value: string): Date | null {
  const parts = value.trim().split(/\s+/);
  if (parts.length !== 3) return null;
  const [day, mon, year] = parts;
  const month = MONTHS[mon];
  if (month === undefined) return null;
  const date = new Date(Number(year), month, Number(day));
  return Number.isNaN(date.getTime()) ? null : date;
}

function windowProgress(win: RegistrationWindow): number | null {
  const opens = parseDate(win.opens);
  const closes = parseDate(win.closes);
  if (!opens || !closes) return null;
  const total = closes.getTime() - opens.getTime();
  if (total <= 0) return null;
  const elapsed = Date.now() - opens.getTime();
  return Math.min(100, Math.max(0, (elapsed / total) * 100));
}

function WindowCard({ win }: { win: RegistrationWindow }) {
  const isOpen = win.status === "Open";
  const progress = isOpen ? windowProgress(win) : null;

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-slate-200 bg-white p-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <div className="flex-1">
        <div className="flex items-center gap-1.5">
          <h4 className="text-[11px] font-semibold text-slate-800">{win.category}</h4>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
              isOpen ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"
            }`}
          >
            <span className="h-1 w-1 rounded-full bg-current" />
            {win.status}
          </span>
        </div>
        <div className="mt-1 flex items-center gap-1 text-[11px] text-slate-500">
          <IconCalendar size={11} />
          <span>
            {win.opens} <span className="text-slate-300">&rarr;</span> {win.closes}
          </span>
        </div>
        {progress !== null && (
          <div className="mt-2 h-1 w-full max-w-xs overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-emerald-500" style={{ width: `${progress}%` }} />
          </div>
        )}
      </div>
    </div>
  );
}

export default function WindowsPage() {
  const [windows, setWindows] = useState<RegistrationWindow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newCategory, setNewCategory] = useState("");
  const [newOpens, setNewOpens] = useState("");
  const [newCloses, setNewCloses] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        setWindows(await WindowsApi.list());
      } catch (err) {
        setError(err instanceof ApiError ? err.message : "Could not load registration windows.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleAddWindow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategory || !newOpens || !newCloses) return;
    setSaving(true);
    setSaveError(null);
    try {
      const created = await WindowsApi.create({
        name: newCategory,
        opensAt: new Date(newOpens).toISOString(),
        closesAt: new Date(newCloses).toISOString(),
      });
      setWindows((prev) => [created, ...prev]);
      setNewCategory("");
      setNewOpens("");
      setNewCloses("");
    } catch (err) {
      setSaveError(err instanceof ApiError ? err.message : "Could not create the window.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <StaffShell
      requiredRoles={["Admin"]}
      pageTitle="Registration windows"
      eyebrow="FFMS federation admin"
      roleLabel="Federation admin"
      navigation={<AdminNavigation />}
    >
      <div className="mb-5">
        <h2 className="text-base font-semibold text-slate-800">Registration windows</h2>
        <p className="mt-1 max-w-2xl text-xs text-slate-500">
          Control when clubs may register new players and submit transfers.
        </p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-3">
        <div className="space-y-2 lg:col-span-2">
          {loading && <p className="text-xs text-slate-400">Loading windows…</p>}
          {!loading && error && <p className="text-xs text-red-500">{error}</p>}
          {!loading && !error && windows.length === 0 && (
            <p className="text-xs text-slate-400">No registration windows yet.</p>
          )}
          {!loading && !error && windows.map((win) => (
            <WindowCard key={win.id} win={win} />
          ))}
        </div>

        <div className="lg:sticky lg:top-6 lg:col-span-1">
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-4 py-2">
              <h3 className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                Create new window
              </h3>
            </div>
            <form onSubmit={handleAddWindow} className="space-y-3 px-4 py-3">
              <div>
                <label htmlFor="category" className="mb-1 block text-xs font-medium text-slate-700">
                  Category
                </label>
                <input
                  id="category"
                  type="text"
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-400"
                  placeholder="e.g. Mid-season transfer window"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="opens" className="mb-1 block text-xs font-medium text-slate-700">
                    Opens on
                  </label>
                  <input
                    id="opens"
                    type="date"
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-400"
                    value={newOpens}
                    onChange={(e) => setNewOpens(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="closes" className="mb-1 block text-xs font-medium text-slate-700">
                    Closes on
                  </label>
                  <input
                    id="closes"
                    type="date"
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-400"
                    value={newCloses}
                    onChange={(e) => setNewCloses(e.target.value)}
                    required
                  />
                </div>
              </div>
              {saveError && <p className="text-xs text-red-500">{saveError}</p>}
              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-md bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
              >
                {saving ? "Saving…" : "Save window"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </StaffShell>
  );
}
