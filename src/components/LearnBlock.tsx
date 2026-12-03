import { useState } from "react";
import { CheckSquare, ExternalLink, Plus, RefreshCw, Square, Trash2 } from "lucide-react";
import { apiGenerateLearningPlan } from "../lib/api";
import { safeHttpUrl } from "../lib/url";
import { CareerOSState, LearningPlanState, SkillLevel, StudentSkill } from "../types/career";

interface LearnBlockProps {
  state: CareerOSState;
  onUpdateSkills: (skills: StudentSkill[]) => void;
  onReplaceLearningPlan: (plan: LearningPlanState) => void;
  onToggleDailyTask: (dayLabel: string) => void;
}

const LEVELS: SkillLevel[] = ["None", "Beginner", "Intermediate", "Confident"];

export function LearnBlock({
  state,
  onUpdateSkills,
  onReplaceLearningPlan,
  onToggleDailyTask,
}: LearnBlockProps) {
  const [newSkill, setNewSkill] = useState("");
  const [newLevel, setNewLevel] = useState<SkillLevel>("Beginner");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newSkill.trim();
    if (!trimmed) return;
    onUpdateSkills([...state.skills, { name: trimmed, level: newLevel }]);
    setNewSkill("");
  };

  const handleChangeLevel = (idx: number, level: SkillLevel) => {
    const next = state.skills.map((s, i) => (i === idx ? { ...s, level } : s));
    onUpdateSkills(next);
  };

  const handleRemoveSkill = (idx: number) => {
    onUpdateSkills(state.skills.filter((_, i) => i !== idx));
  };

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
            <strong className="text-slate-900">{state.targetTrack}</strong> · {state.profile.weeklyHours} hrs/week
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">
            Skills to Learn & Free Courses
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

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      {/* Current Skills Editor + Skill Gap Table */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-slate-900">
            Your Current Skills
          </h2>
          <form onSubmit={handleAddSkill} className="flex items-center gap-2">
            <input
              type="text"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              aria-label="New skill name"
              placeholder="Add skill (e.g. SQL)"
              className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
            <select
              value={newLevel}
              onChange={(e) => setNewLevel(e.target.value as SkillLevel)}
              aria-label="New skill proficiency"
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-800"
            >
              {LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="rounded-lg bg-slate-900 p-2 text-white hover:bg-slate-800 shrink-0"
              aria-label="Add skill"
            >
              <Plus className="h-4 w-4" />
            </button>
          </form>

          <ul className="divide-y divide-slate-100">
            {state.skills.map((skill, idx) => (
              <li key={`${skill.name}-${idx}`} className="flex items-center justify-between gap-2 py-2.5">
                <span className="text-sm font-medium text-slate-800 truncate">{skill.name}</span>
                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={skill.level}
                    onChange={(e) => handleChangeLevel(idx, e.target.value as SkillLevel)}
                    aria-label={`Proficiency for ${skill.name}`}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-700"
                  >
                    {LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(idx)}
                    className="p-1 text-slate-400 hover:text-red-600"
                    aria-label={`Remove ${skill.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Skill Gap Analysis Table */}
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
              {state.learningPlan.skillGaps.map((gap, i) => (
                <div key={i} className="p-5 space-y-1.5">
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

      {/* 5-Day Daily Learning Plan + Search-Grounded Research Recommendations */}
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
              Recommended Research & Guides
            </h2>
          </div>

          <p className="text-sm leading-relaxed text-slate-600 whitespace-pre-line">
            {state.learningPlan.researchSummary}
          </p>

          {state.learningPlan.researchSources.length > 0 && (
            <div className="border-t border-slate-100 pt-4 space-y-2">
              <div className="text-xs font-semibold text-slate-700">Direct Study Sources</div>
              <ul className="divide-y divide-slate-100">
                {state.learningPlan.researchSources.map((src, idx) => (
                  <li key={idx} className="py-2">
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
