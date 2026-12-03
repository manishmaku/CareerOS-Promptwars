import { useEffect, useState } from "react";
import { ShieldCheck, Trash2, X } from "lucide-react";
import { CareerOSState, StudentProfile } from "../types/career";

interface ProfileModalProps {
  open: boolean;
  onClose: () => void;
  state: CareerOSState;
  onSaveProfile: (patch: Partial<StudentProfile>) => void;
  onClearAllData: () => void;
}

const STAGE_OPTIONS = [
  "After 10th / Class 11–12",
  "1st Year B.Tech CSE",
  "1st Year Undergraduate",
  "2nd Year Undergraduate",
  "3rd Year Undergraduate",
  "Final Year Undergraduate",
  "Recent Graduate",
];

export function ProfileModal({
  open,
  onClose,
  state,
  onSaveProfile,
  onClearAllData,
}: ProfileModalProps) {
  const [form, setForm] = useState<StudentProfile>(state.profile);

  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    setForm(state.profile);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus?.();
    };
  }, [open, state.profile, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile(form);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 id="profile-modal-title" className="font-display text-lg font-bold text-slate-900">
              Student Memory & Data Privacy
            </h2>
            <p className="text-xs text-slate-500">
              Active Track: {state.targetTrack} · Zero login wall · Stored only on your device
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            aria-label="Close profile dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-medium text-slate-700">Student Name</span>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-700">Academic Stage</span>
              <select
                value={STAGE_OPTIONS.includes(form.year) ? form.year : STAGE_OPTIONS[0]}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                {STAGE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-700">Stream / Major</span>
              <input
                type="text"
                required
                value={form.major}
                onChange={(e) => setForm({ ...form, major: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-700">Location / Region</span>
              <input
                type="text"
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-700">
                Available Study Hours / Week
              </span>
              <input
                type="number"
                min={2}
                max={40}
                value={form.weeklyHours}
                onChange={(e) =>
                  setForm({ ...form, weeklyHours: Math.max(2, Number(e.target.value) || 6) })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-700">GitHub Username (Optional)</span>
              <input
                type="text"
                placeholder="e.g. octocat"
                value={form.githubUsername}
                onChange={(e) => setForm({ ...form, githubUsername: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-xs font-medium text-slate-700">
              Current Situation & Career Confusion Note
            </span>
            <textarea
              rows={2}
              value={form.bioNote}
              onChange={(e) => setForm({ ...form, bioNote: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </label>

          {/* Privacy & Local Reset */}
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 flex-1 min-w-[220px]">
              <ShieldCheck className="h-4 w-4 text-emerald-700 mt-0.5 shrink-0" />
              <div className="text-xs text-slate-600 leading-relaxed">
                <strong className="text-slate-900">Private by default:</strong> Your progress stays in your browser—never in a public database—and Gemini runs server-side with hidden keys.
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onClearAllData();
                onClose();
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 shrink-0"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Reset Local Data</span>
            </button>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
            >
              Save Student Memory
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
