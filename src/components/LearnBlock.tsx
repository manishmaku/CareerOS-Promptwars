import { useState } from "react";
import { CheckSquare, ExternalLink, RefreshCw, Square } from "lucide-react";
import { apiGenerateLearningPlan } from "../lib/api";
import { safeHttpUrl } from "../lib/url";
import { CareerOSState, LearningPlanState, StudentSkill } from "../types/career";
import { ErrorAlert } from "./ErrorAlert";
import { SkillInventoryCard } from "./SkillInventoryCard";

interface LearnBlockProps {
  state: CareerOSState;
  onUpdateSkills: (skills: StudentSkill[]) => void;
  onReplaceLearningPlan: (plan: LearningPlanState) => void;
  onToggleDailyTask: (dayLabel: string) => void;
}

export function LearnBlock({
  state,
  onUpdateSkills,
  onReplaceLearningPlan,
  onToggleDailyTask,
}: LearnBlockProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const plan = await apiGenerateLearningPlan(
        state.profile,
        state.targetTrack,
        state.skills
      );
      onReplaceLearningPlan({
        ...plan,
        dailyPlan: plan.dailyPlan.map((d) => ({ ...d, completed: false })),
        generatedAt: new Date().toISOString(),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate learning plan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-slate-500">
            <strong className="text-slate-900">{state.targetTrack}</strong> ·{" "}
            {state.profile.weeklyHours} hrs/week
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">
            Skills to Learn &amp; Free Courses
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            <strong>Focus rule:</strong> Fix your top gaps with short daily steps—skip long video playlists.
          </p>
        </div>
        <button
          type="button"
          onClick={handleGenerate}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60 whitespace-nowrap shrink-0"
        >
          <RefreshCw
            aria-hidden="true"
            className={`h-4 w-4 ${loading ? "animate-spin motion-reduce:animate-none" : ""}`}
          />
          <span>{loading ? "Updating Plan..." : "Refresh Skills & Courses"}</span>
        </button>
      </div>

      <ErrorAlert message={error} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <SkillInventoryCard skills={state.skills} onUpdateSkills={onUpdateSkills} />

        <div className="lg:col-span-8 rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="border-b border-slate-200 px-6 py-4 flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-slate-900">
              Skill Gap Analysis for {state.targetTrack}
            </h2>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              {state.learningPlan.skillGaps.length} priority gaps
            </span>
          </div>

          {state.learningPlan.skillGaps.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Click <strong>&quot;Refresh Skills &amp; Courses&quot;</strong> above to get your skill gaps and daily plan.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {state.learningPlan.skillGaps.map((gap) => (
                <div key={gap.skill} className="p-5 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900">{gap.skill}</h3>
                    <div className="text-xs font-mono tabular-nums text-slate-600">
                      {gap.currentLevel} → {gap.targetLevel} ·{" "}
                      <span
                        className={
                          gap.priority.toLowerCase() === "high"
                            ? "font-semibold text-amber-700"
                            : "text-slate-600"
                        }
                      >
                        {gap.priority} Priority
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600">{gap.whyNeeded}</p>
                  <p className="text-xs text-slate-500">
                    <span className="font-semibold text-slate-700">Practice drill: </span>
                    {gap.practiceExercise}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-6 py-4 flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-slate-900">
              5-Day Focused Daily Learning Plan
            </h2>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              {state.learningPlan.dailyPlan.filter((d) => d.completed).length}/
              {state.learningPlan.dailyPlan.length} done
            </span>
          </div>
          {state.learningPlan.dailyPlan.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Generate your plan above to receive daily 40–75 minute focused tasks.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {state.learningPlan.dailyPlan.map((day) => (
                <div key={day.dayLabel} className="flex items-start gap-3.5 px-6 py-4">
                  <button
                    type="button"
                    onClick={() => onToggleDailyTask(day.dayLabel)}
                    aria-pressed={day.completed}
                    className="mt-0.5 shrink-0 text-slate-400 hover:text-slate-900"
                    aria-label={`Toggle ${day.dayLabel}`}
                  >
                    {day.completed ? (
                      <CheckSquare className="h-5 w-5 text-emerald-600" />
                    ) : (
                      <Square className="h-5 w-5" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="text-xs font-mono tabular-nums text-slate-500">
                      {day.dayLabel} · {day.durationMinutes} mins · {day.focusTopic}
                    </div>
                    <div
                      className={`text-sm font-medium ${
                        day.completed ? "line-through text-slate-400" : "text-slate-900"
                      }`}
                    >
                      {day.task}
                    </div>
                    <div className="text-xs text-slate-500">Check: {day.outputCheck}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <div>
            <div className="text-xs font-medium text-slate-500">
              Verified via Gemini Google Search Grounding
            </div>
            <h2 className="mt-1 font-display text-base font-bold text-slate-900">
              Recommended Research &amp; Guides
            </h2>
          </div>

          <p className="text-sm leading-relaxed text-slate-600 whitespace-pre-line">
            {state.learningPlan.researchSummary}
          </p>

          {state.learningPlan.researchSources.length > 0 && (
            <div className="border-t border-slate-100 pt-4 space-y-2">
              <div className="text-xs font-semibold text-slate-700">Direct Study Sources</div>
              <ul className="divide-y divide-slate-100">
                {state.learningPlan.researchSources.map((src) => (
                  <li key={src.url} className="py-2">
                    <a
                      href={safeHttpUrl(src.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between gap-2 text-sm font-medium text-blue-700 hover:underline"
                    >
                      <span className="truncate">{src.title}</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-blue-700" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
