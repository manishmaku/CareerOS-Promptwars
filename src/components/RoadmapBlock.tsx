import { useState } from "react";
import { ArrowRight, CheckCircle2, Circle, RefreshCw } from "lucide-react";
import { apiGenerateRoadmap } from "../lib/api";
import { CareerBlockId, CareerOSState, MilestoneItem } from "../types/career";

interface RoadmapBlockProps {
  state: CareerOSState;
  onToggleMilestone: (id: string) => void;
  onReplaceRoadmap: (
    title: string,
    overview: string,
    milestones: MilestoneItem[]
  ) => void;
  onNavigate: (block: CareerBlockId) => void;
}

const VALID_BLOCKS: CareerBlockId[] = [
  "discover",
  "learn",
  "projects",
  "opportunities",
  "job-agent",
];

export function RoadmapBlock({
  state,
  onToggleMilestone,
  onReplaceRoadmap,
  onNavigate,
}: RoadmapBlockProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [phaseFilter, setPhaseFilter] = useState<string>("All");

  const phases = Array.from(new Set(state.roadmap.milestones.map((m) => m.phase)));
  const completed = state.roadmap.milestones.filter((m) => m.completed).length;
  const total = state.roadmap.milestones.length;
  const nextMilestoneId = state.roadmap.milestones.find((m) => !m.completed)?.id;

  const filteredMilestones =
    phaseFilter === "All"
      ? state.roadmap.milestones
      : state.roadmap.milestones.filter((m) => m.phase === phaseFilter);

  const selectedTrackObj = state.discoveryResult?.recommendedTracks.find(
    (t) => t.title === state.targetTrack
  );
  const monthlySkills =
    state.learningPlan.skillGaps.length > 0
      ? state.learningPlan.skillGaps.slice(0, 4).map((g) => ({
          name: g.skill,
          detail: `${g.currentLevel} → ${g.targetLevel}`,
        }))
      : (selectedTrackObj?.coreSkills ?? ["Problem Framing", "Core Basics", "Mini Project"]).map(
          (skillName) => ({
            name: skillName,
            detail: "Core skill for this month",
          })
        );

  const handleRegenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiGenerateRoadmap(state.profile, state.targetTrack);
      const formatted: MilestoneItem[] = data.milestones.map((m) => ({
        ...m,
        linkedBlock: VALID_BLOCKS.includes(m.linkedBlock as CareerBlockId)
          ? (m.linkedBlock as CareerBlockId)
          : "learn",
        completed: false,
      }));
      onReplaceRoadmap(data.roadmapTitle, data.plainEnglishOverview, formatted);
      setPhaseFilter("All");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate roadmap.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-slate-500 tabular-nums">
            <strong className="text-slate-900">{state.targetTrack}</strong> · {completed}/{total}{" "}
            steps done
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">
            {state.roadmap.roadmapTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            <strong>Simple rule:</strong> {state.roadmap.plainEnglishOverview}
          </p>
        </div>
        <button
          type="button"
          onClick={handleRegenerate}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60 whitespace-nowrap shrink-0"
        >
          <RefreshCw
            aria-hidden="true"
            className={`h-4 w-4 ${loading ? "animate-spin motion-reduce:animate-none" : ""}`}
          />
          <span>{loading ? "Updating Steps..." : "Refresh Roadmap"}</span>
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

      {/* Visual Interactive Phase Stepper */}
      <section className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {phases.map((phase, idx) => {
          const phaseItems = state.roadmap.milestones.filter((m) => m.phase === phase);
          const phaseDone = phaseItems.filter((m) => m.completed).length;
          const active = phaseFilter === phase;
          return (
            <button
              key={phase}
              type="button"
              onClick={() => setPhaseFilter(active ? "All" : phase)}
              aria-pressed={active}
              className={`rounded-xl border p-4 text-left transition-colors ${
                active
                  ? "border-slate-900 bg-slate-900 text-white"
                  : phaseDone === phaseItems.length && phaseItems.length > 0
                  ? "border-emerald-200 bg-emerald-50/60 text-slate-900"
                  : "border-slate-200 bg-white text-slate-800 hover:bg-slate-50"
              }`}
            >
              <div className="flex items-center justify-between text-xs font-mono tabular-nums opacity-75">
                <span>Phase {idx + 1}</span>
                <span>
                  {phaseDone}/{phaseItems.length}
                </span>
              </div>
              <div className="mt-1.5 text-sm font-bold">{phase}</div>
            </button>
          );
        })}
      </section>

      {/* Skills to Learn This Month (Highlighted Key Frame) */}
      <section className="rounded-xl border border-blue-200 bg-blue-50/50 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-sm font-bold text-slate-900">
            Skills, Courses &amp; Certifications This Month ·{" "}
            <span className="font-normal text-slate-600">{state.profile.weeklyHours} hrs/week</span>
          </h2>
          <button
            type="button"
            onClick={() => onNavigate("learn")}
            className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline whitespace-nowrap shrink-0"
          >
            <span>Open Daily Plan</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {monthlySkills.map((item, idx) => (
            <div key={idx} className="rounded-lg border border-blue-100 bg-white px-3.5 py-2.5">
              <div className="text-sm font-semibold text-slate-900">{item.name}</div>
              <div className="text-xs text-slate-500">{item.detail}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Brief Step-by-Step Milestone List */}
      <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
        {filteredMilestones.map((ms) => {
          const isNextUp = ms.id === nextMilestoneId;
          return (
            <div
              key={ms.id}
              className={`grid grid-cols-1 gap-4 p-5 lg:grid-cols-12 lg:items-center transition-colors ${
                isNextUp ? "bg-blue-50/40" : "hover:bg-slate-50/60"
              }`}
            >
              <div className="lg:col-span-5 flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => onToggleMilestone(ms.id)}
                  aria-pressed={ms.completed}
                  className="mt-0.5 shrink-0 text-slate-400 hover:text-slate-900"
                  aria-label={`Mark step ${ms.stepNumber} done`}
                >
                  {ms.completed ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  ) : (
                    <Circle className={`h-5 w-5 ${isNextUp ? "text-blue-600" : ""}`} />
                  )}
                </button>
                <div>
                  <div className="text-xs font-mono tabular-nums text-slate-500">
                    Step 0{ms.stepNumber} · {ms.estimatedHours} hrs
                    {isNextUp && (
                      <span className="ml-2 font-sans font-semibold text-blue-700">· Next Up</span>
                    )}
                  </div>
                  <h3
                    className={`mt-0.5 text-sm font-bold ${
                      ms.completed ? "line-through text-slate-400" : "text-slate-900"
                    }`}
                  >
                    {ms.title}
                  </h3>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-1 text-xs text-slate-600">
                <div>
                  <strong className="text-slate-900">Action:</strong> {ms.concreteAction}
                </div>
                <div>
                  <strong className="text-slate-900">Output:</strong> {ms.deliverable}
                </div>
              </div>

              <div className="lg:col-span-2 flex lg:justify-end">
                <button
                  type="button"
                  onClick={() => onNavigate(ms.linkedBlock)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                    isNextUp
                      ? "bg-slate-900 text-white hover:bg-slate-800"
                      : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <span>{ms.completed ? "Review" : "Start"}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
