import { useEffect, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  CheckSquare,
  CircleDot,
  RefreshCw,
  Square,
} from "lucide-react";
import { apiRefreshBrainPlan } from "../lib/api";
import { BrainPlanState, CareerBlockId, CareerOSState } from "../types/career";

interface HomeHubProps {
  state: CareerOSState;
  metrics: {
    completedMilestones: number;
    totalMilestones: number;
    shippedProjects: number;
    activeProjects: number;
    activeReminders: number;
    weeklyCompleted: number;
    weeklyTotal: number;
    journeyStage: number;
  };
  onNavigate: (block: CareerBlockId) => void;
  onToggleWeeklyTask: (id: string) => void;
  onReplaceBrainPlan: (plan: BrainPlanState) => void;
}

const DESTINATION_LABELS: Record<CareerBlockId, string> = {
  home: "My Home",
  journey: "My Home",
  brain: "My Home",
  discover: "Discover",
  roadmap: "Roadmap",
  learn: "Learn & Build",
  projects: "Learn & Build",
  opportunities: "Opportunities",
  "job-agent": "Career Agent",
};

const JOURNEY_STAGES: Array<{
  stage: number;
  shortTitle: string;
  start: string;
  result: string;
  block: CareerBlockId;
  action: string;
}> = [
  {
    stage: 0,
    shortTitle: "Start Fresh",
    start: "No idea which stream or job fits.",
    result: "Your hours and comfort saved.",
    block: "discover",
    action: "Answer 10 Questions",
  },
  {
    stage: 1,
    shortTitle: "Find Fit",
    start: "Confused by too many options.",
    result: "3 fitting paths + 1 chosen track.",
    block: "discover",
    action: "Open Discover",
  },
  {
    stage: 2,
    shortTitle: "Learn Basics",
    start: "Courses scattered across sites.",
    result: "Daily plan + monthly skills ready.",
    block: "learn",
    action: "Open Learn & Build",
  },
  {
    stage: 3,
    shortTitle: "Build Proof",
    start: "Nothing to show on GitHub yet.",
    result: "1–2 real projects completed.",
    block: "projects",
    action: "Open Projects",
  },
  {
    stage: 4,
    shortTitle: "Join Events",
    start: "Missing hackathon & aid dates.",
    result: "Contests & scholarships tracked.",
    block: "opportunities",
    action: "Open Opportunities",
  },
  {
    stage: 5,
    shortTitle: "Career Ready",
    start: "Unsure how to present your work.",
    result: "Portfolio, pitch & readiness set.",
    block: "job-agent",
    action: "Open Career Agent",
  },
];

export function HomeHub({
  state,
  metrics,
  onNavigate,
  onToggleWeeklyTask,
  onReplaceBrainPlan,
}: HomeHubProps) {
  const [viewMode, setViewMode] = useState<"weekly" | "journey">("weekly");
  const [selectedStage, setSelectedStage] = useState<number>(metrics.journeyStage);
  const [loadingPlan, setLoadingPlan] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setSelectedStage(metrics.journeyStage);
  }, [metrics.journeyStage]);

  const progressPercent = Math.round((metrics.journeyStage / 5) * 100);
  const activeStageInfo =
    JOURNEY_STAGES.find((s) => s.stage === selectedStage) ?? JOURNEY_STAGES[metrics.journeyStage];

  const handleRefreshPlan = async () => {
    setLoadingPlan(true);
    setError(null);
    try {
      const updated = await apiRefreshBrainPlan(state);
      onReplaceBrainPlan({
        ...updated,
        rightNowAction: {
          ...updated.rightNowAction,
          targetBlock: (updated.rightNowAction.targetBlock as CareerBlockId) || "learn",
        },
        proactiveNudges: updated.proactiveNudges.map((n) => ({
          ...n,
          targetBlock: (n.targetBlock as CareerBlockId) || "roadmap",
        })),
        weeklyPlan: updated.weeklyPlan.map((w) => ({
          ...w,
          linkedBlock: (w.linkedBlock as CareerBlockId) || "learn",
          completed: false,
        })),
        generatedAt: new Date().toISOString(),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not refresh weekly plan.");
    } finally {
      setLoadingPlan(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Focused Hero: Highlighted Next Action + Campus Visual */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 sm:p-7 space-y-5">
          <div className="space-y-3">
            <div className="text-xs font-medium text-slate-500 tabular-nums">
              {state.profile.name} · {state.profile.year} ·{" "}
              <strong className="text-slate-800">{state.profile.weeklyHours} hrs/week</strong>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Your path to <span className="text-blue-700">{state.targetTrack}</span>
            </h1>
            <ul className="space-y-1.5 text-sm text-slate-600">
              <li>
                <strong className="font-semibold text-slate-900">Where you are:</strong>{" "}
                Stage {metrics.journeyStage} of 5 ({progressPercent}% complete)
              </li>
              <li>
                <strong className="font-semibold text-slate-900">Next unlock:</strong>{" "}
                {state.brainPlan.nextStageUnlockCondition}
              </li>
            </ul>
          </div>

          {/* Highlighted Do-This-Next Frame */}
          <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0 flex-1 space-y-1">
              <div className="text-xs font-semibold text-blue-800 tabular-nums">
                Do This Next · {state.brainPlan.rightNowAction.estimatedMinutes} mins
              </div>
              <div className="text-sm font-bold text-slate-900">
                {state.brainPlan.rightNowAction.title}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate(state.brainPlan.rightNowAction.targetBlock)}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Go to {DESTINATION_LABELS[state.brainPlan.rightNowAction.targetBlock]}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative overflow-hidden rounded-xl border border-slate-200 bg-slate-900 min-h-[240px]">
          <img
            src="/src/assets/images/journey_horizon_banner_1796202465540.jpg"
            alt="Campus walkway representing student progress from zero to first career"
            decoding="async"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover lg:absolute lg:inset-0"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent" />
          <div className="relative flex h-full flex-col justify-end p-6 text-white space-y-2">
            <div className="text-xs text-blue-200 font-medium tabular-nums">
              {metrics.completedMilestones}/{metrics.totalMilestones} Steps ·{" "}
              {metrics.shippedProjects} Built · {metrics.activeReminders} Deadlines
            </div>
            <p className="text-sm font-medium leading-snug text-white">
              {state.brainPlan.companionMessage}
            </p>
          </div>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      {/* Interactive Inner Tabs: Weekly Plan vs. Interactive Journey Map */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div
            role="group"
            aria-label="Dashboard view mode"
            className="flex items-center gap-1 rounded-lg bg-slate-100 p-1"
          >
            <button
              type="button"
              onClick={() => setViewMode("weekly")}
              aria-pressed={viewMode === "weekly"}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                viewMode === "weekly"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              This Week&apos;s Plan ({metrics.weeklyCompleted}/{metrics.weeklyTotal})
            </button>
            <button
              type="button"
              onClick={() => setViewMode("journey")}
              aria-pressed={viewMode === "journey"}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                viewMode === "journey"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Student Journey Map (Stage {metrics.journeyStage}/5)
            </button>
          </div>

          {viewMode === "weekly" && (
            <button
              type="button"
              onClick={handleRefreshPlan}
              disabled={loadingPlan}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              <RefreshCw
                aria-hidden="true"
                className={`h-3.5 w-3.5 ${loadingPlan ? "animate-spin motion-reduce:animate-none" : ""}`}
              />
              <span>{loadingPlan ? "Updating..." : "Refresh Weekly Plan"}</span>
            </button>
          )}
        </div>

        {viewMode === "weekly" ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-100">
            <div className="lg:col-span-8 divide-y divide-slate-100">
              {state.brainPlan.weeklyPlan.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => onToggleWeeklyTask(item.id)}
                      aria-pressed={item.completed}
                      className="mt-0.5 text-slate-400 hover:text-slate-900 shrink-0"
                      aria-label={`Toggle ${item.task}`}
                    >
                      {item.completed ? (
                        <CheckSquare className="h-5 w-5 text-emerald-600" />
                      ) : (
                        <Square className="h-5 w-5" />
                      )}
                    </button>
                    <div className="min-w-0">
                      <div className="text-xs font-mono tabular-nums text-slate-500">
                        <strong className="text-slate-800">{item.day}</strong> · {item.minutes} mins ·{" "}
                        {DESTINATION_LABELS[item.linkedBlock]}
                      </div>
                      <div
                        className={`text-sm font-medium ${
                          item.completed ? "line-through text-slate-400" : "text-slate-900"
                        }`}
                      >
                        {item.task}
                      </div>
                      <div className="text-xs text-slate-500">
                        <strong className="text-slate-700">Goal:</strong> {item.outcome}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.linkedBlock)}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                  >
                    Open
                  </button>
                </div>
              ))}
            </div>

            {/* Key Reminders & Profile Memory */}
            <div className="lg:col-span-4 p-6 space-y-5 bg-slate-50/40">
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Key Reminders
                </h3>
                <ul className="mt-2.5 space-y-2.5">
                  {state.brainPlan.proactiveNudges.map((nudge, idx) => (
                    <li
                      key={idx}
                      className="rounded-lg border border-amber-200 bg-amber-50/70 p-3 text-xs space-y-1.5"
                    >
                      <div className="font-semibold text-amber-900">{nudge.kind}</div>
                      <p className="text-slate-700">{nudge.message}</p>
                      <button
                        type="button"
                        onClick={() => onNavigate(nudge.targetBlock)}
                        className="font-medium text-blue-700 hover:underline"
                      >
                        Open {DESTINATION_LABELS[nudge.targetBlock]} →
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-slate-200 pt-4 space-y-2 text-xs text-slate-600">
                <div className="font-semibold text-slate-900">Saved Memory</div>
                <div>
                  <strong>Track:</strong> {state.targetTrack}
                </div>
                <div>
                  <strong>Top Skills:</strong>{" "}
                  {state.skills.map((s) => s.name).slice(0, 3).join(", ")}
                </div>
                <div>
                  <strong>GitHub:</strong>{" "}
                  {state.githubData ? `@${state.githubData.profile.login}` : "Not connected"}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Interactive Visual Start-to-Job Map */
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
              {JOURNEY_STAGES.map((item) => {
                const done = item.stage < metrics.journeyStage;
                const current = item.stage === metrics.journeyStage;
                const selected = item.stage === selectedStage;
                return (
                  <button
                    key={item.stage}
                    type="button"
                    onClick={() => setSelectedStage(item.stage)}
                    aria-pressed={selected}
                    className={`rounded-xl border p-3.5 text-left transition-colors ${
                      selected
                        ? "border-slate-900 bg-slate-900 text-white"
                        : current
                        ? "border-blue-600 bg-blue-50/60 text-slate-900"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs tabular-nums opacity-75">
                        0{item.stage}
                      </span>
                      {done ? (
                        <CheckCircle2
                          className={`h-4 w-4 ${selected ? "text-emerald-300" : "text-emerald-600"}`}
                        />
                      ) : current ? (
                        <CircleDot
                          className={`h-4 w-4 ${selected ? "text-blue-300" : "text-blue-600"}`}
                        />
                      ) : null}
                    </div>
                    <div className="mt-2 text-sm font-semibold">{item.shortTitle}</div>
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1.5 text-sm">
                <div className="text-xs font-mono tabular-nums text-slate-500">
                  Stage {activeStageInfo.stage} ·{" "}
                  {activeStageInfo.stage < metrics.journeyStage
                    ? "Done"
                    : activeStageInfo.stage === metrics.journeyStage
                    ? "You are here"
                    : "Coming up"}
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  {activeStageInfo.shortTitle}
                </h3>
                <div className="text-slate-700">
                  <strong>Problem:</strong> {activeStageInfo.start}
                </div>
                <div className="text-slate-700">
                  <strong>Result:</strong> {activeStageInfo.result}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate(activeStageInfo.block)}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                <span>{activeStageInfo.action}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
