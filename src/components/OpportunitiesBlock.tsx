import { useState } from "react";
import { Bell, BellOff, Bookmark, Check, ExternalLink, RefreshCw } from "lucide-react";
import { apiDiscoverOpportunities } from "../lib/api";
import { safeHttpUrl } from "../lib/url";
import { CareerOSState, OpportunityCategory, OpportunityItem } from "../types/career";

interface OpportunitiesBlockProps {
  state: CareerOSState;
  onMergeOpportunities: (items: OpportunityItem[]) => void;
  onToggleFlag: (id: string, field: "saved" | "reminderEnabled" | "applied") => void;
}

function getDaysRemaining(isoDate: string): number {
  const target = new Date(`${isoDate}T23:59:59`);
  const now = new Date();
  const diff = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  return Number.isNaN(diff) ? 14 : diff;
}

export function OpportunitiesBlock({
  state,
  onMergeOpportunities,
  onToggleFlag,
}: OpportunitiesBlockProps) {
  const [filter, setFilter] = useState<"All" | OpportunityCategory | "Saved">("All");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDiscover = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiDiscoverOpportunities(state.profile, state.targetTrack);
      const validCats: OpportunityCategory[] = ["Hackathon", "Ideathon", "Scholarship", "Fellowship"];
      const formatted: OpportunityItem[] = res.opportunities.map((o, idx) => ({
        ...o,
        id: o.id || `opp-live-${Date.now()}-${idx}`,
        category: validCats.includes(o.category as OpportunityCategory)
          ? (o.category as OpportunityCategory)
          : "Hackathon",
        saved: false,
        reminderEnabled: false,
        applied: false,
      }));
      onMergeOpportunities(formatted);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not find live opportunities.");
    } finally {
      setLoading(false);
    }
  };

  const filtered = state.opportunities
    .filter((o) => {
      if (filter === "Saved") return o.saved;
      if (filter === "All") return true;
      return o.category === filter;
    })
    .sort((a, b) => a.deadlineIso.localeCompare(b.deadlineIso));

  const upcomingReminders = state.opportunities.filter(
    (o) => o.reminderEnabled && !o.applied
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-slate-500 tabular-nums">
            <strong className="text-slate-900">{upcomingReminders.length} reminders active</strong> ·{" "}
            {state.targetTrack}
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">
            Hackathons, Ideathons, Fellowships &amp; Scholarships
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            <strong>All deadlines in one place.</strong> Save events, workshops, and fellowships with reminders.
          </p>
        </div>
        <button
          type="button"
          onClick={handleDiscover}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60 whitespace-nowrap shrink-0"
        >
          <RefreshCw
            aria-hidden="true"
            className={`h-4 w-4 ${loading ? "animate-spin motion-reduce:animate-none" : ""}`}
          />
          <span>{loading ? "Finding Events..." : "Find Fresh Events"}</span>
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-3">
        <div
          role="group"
          aria-label="Filter opportunities by category"
          className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
        >
          {(["All", "Hackathon", "Ideathon", "Scholarship", "Fellowship", "Saved"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              aria-pressed={filter === tab}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                filter === tab
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <span className="font-mono text-xs tabular-nums text-slate-500">
          Nearest deadlines first
        </span>
      </div>

      {/* Opportunities List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No items in this filter yet.
          </div>
        ) : (
          filtered.map((opp) => {
            const days = getDaysRemaining(opp.deadlineIso);
            const isUrgent = days <= 7 && !opp.applied;

            return (
              <div
                key={opp.id}
                className={`rounded-xl border p-5 grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-center ${
                  opp.applied
                    ? "border-emerald-200 bg-emerald-50/40"
                    : isUrgent
                    ? "border-amber-200 bg-amber-50/50"
                    : "border-slate-200 bg-white"
                }`}
              >
                <div className="lg:col-span-7 space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <strong className="font-semibold text-slate-900">{opp.category}</strong>
                    <span aria-hidden="true">·</span>
                    <span>{opp.organizer}</span>
                    <span aria-hidden="true">·</span>
                    <span>{opp.locationOrFormat}</span>
                  </div>
                  <h2 className="font-display text-base font-bold text-slate-900">{opp.title}</h2>
                  <ul className="space-y-1 text-xs text-slate-600">
                    <li>
                      <strong className="text-slate-900">Why it fits:</strong> {opp.whyFit}
                    </li>
                    <li>
                      <strong className="text-slate-900">Prize / Aid:</strong> {opp.reward} ·{" "}
                      <strong className="text-slate-900">Quick tip:</strong> {opp.prepTip}
                    </li>
                  </ul>
                </div>

                <div className="lg:col-span-5 flex flex-col items-start lg:items-end justify-between gap-3">
                  <div className="text-left lg:text-right">
                    <div
                      className={`font-mono text-xs tabular-nums ${
                        opp.applied
                          ? "font-semibold text-emerald-700"
                          : isUrgent
                          ? "font-semibold text-amber-800"
                          : "text-slate-700"
                      }`}
                    >
                      {opp.applied
                        ? "Applied"
                        : days < 0
                        ? "Closed"
                        : days === 0
                        ? "Due today"
                        : `${days} days left`}
                    </div>
                    <div className="font-mono text-xs tabular-nums text-slate-500">
                      {opp.deadlineIso}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleFlag(opp.id, "reminderEnabled")}
                      aria-pressed={opp.reminderEnabled}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                        opp.reminderEnabled
                          ? "border-blue-600 bg-blue-50 text-blue-800"
                          : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {opp.reminderEnabled ? (
                        <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <BellOff className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{opp.reminderEnabled ? "Reminder On" : "Remind"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleFlag(opp.id, "saved")}
                      aria-pressed={opp.saved}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                        opp.saved
                          ? "border-slate-900 bg-slate-900 text-white"
                          : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{opp.saved ? "Saved" : "Save"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleFlag(opp.id, "applied")}
                      aria-pressed={opp.applied}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                        opp.applied
                          ? "border-emerald-600 bg-emerald-100 text-emerald-900"
                          : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{opp.applied ? "Applied" : "Mark Applied"}</span>
                    </button>

                    <a
                      href={safeHttpUrl(opp.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${opp.title} in new tab`}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-blue-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                    >
                      <span>Open</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
