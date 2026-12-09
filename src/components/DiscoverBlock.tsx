import { useState } from "react";
import { Sparkles } from "lucide-react";
import { QUICK_DISCOVERY_QUESTIONS } from "../data/discoveryQuestions";
import { apiDiscoverInterests, apiGenerateRoadmap } from "../lib/api";
import { normalizeRoadmapMilestones } from "../lib/careerUtils";
import {
  CareerBlockId,
  CareerOSState,
  DiscoveryAnswers,
  DiscoveryResult,
  MilestoneItem,
} from "../types/career";
import { DiscoveryResultsPanel } from "./DiscoveryResultsPanel";
import { ErrorAlert } from "./ErrorAlert";

interface DiscoverBlockProps {
  state: CareerOSState;
  onSaveDiscovery: (answers: DiscoveryAnswers, result: DiscoveryResult) => void;
  onSelectTrack: (trackTitle: string) => void;
  onReplaceRoadmap: (
    title: string,
    overview: string,
    milestones: MilestoneItem[]
  ) => void;
  onNavigate: (block: CareerBlockId) => void;
}

export function DiscoverBlock({
  state,
  onSaveDiscovery,
  onSelectTrack,
  onReplaceRoadmap,
  onNavigate,
}: DiscoverBlockProps) {
  const [answers, setAnswers] = useState<DiscoveryAnswers>(state.discoveryAnswers);
  const [prevAnswersProp, setPrevAnswersProp] = useState(state.discoveryAnswers);
  const [loading, setLoading] = useState(false);
  const [selectingTrack, setSelectingTrack] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (prevAnswersProp !== state.discoveryAnswers) {
    setPrevAnswersProp(state.discoveryAnswers);
    setAnswers(state.discoveryAnswers);
  }

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const result = await apiDiscoverInterests(state.profile, answers);
      onSaveDiscovery(answers, {
        ...result,
        generatedAt: new Date().toISOString(),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to analyze interests.");
    } finally {
      setLoading(false);
    }
  };

  const handlePickTrackAndBuildRoadmap = async (trackTitle: string) => {
    onSelectTrack(trackTitle);
    setSelectingTrack(trackTitle);
    setError(null);
    try {
      const roadmapData = await apiGenerateRoadmap(state.profile, trackTitle);
      onReplaceRoadmap(
        roadmapData.roadmapTitle,
        roadmapData.plainEnglishOverview,
        normalizeRoadmapMilestones(roadmapData.milestones)
      );
      onNavigate("roadmap");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Track saved, though roadmap refresh hit a temporary delay."
      );
    } finally {
      setSelectingTrack(null);
    }
  };

  const answeredCount = Object.values(answers).filter((v) => v.trim().length > 0).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-slate-500 tabular-nums">
            <strong className="text-slate-900">{answeredCount}/10 answered</strong> · Takes 30 seconds
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">
            Find the right stream or career path
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            <strong>Tap your choices below.</strong> Gemini suggests{" "}
            <strong>3 fitting paths</strong> and builds your roadmap automatically.
          </p>
        </div>
      </div>

      <ErrorAlert message={error} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleAnalyze}
          className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-6 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="font-display text-base font-bold text-slate-900">
              10 Quick Discovery Questions
            </h2>
            <span className="font-mono text-xs tabular-nums text-slate-500">
              {answeredCount}/10 ready
            </span>
          </div>

          <div className="space-y-5">
            {QUICK_DISCOVERY_QUESTIONS.map((q) => (
              <div key={q.key} className="space-y-2">
                <label
                  htmlFor={`discover-${q.key}`}
                  className="block text-xs font-semibold text-slate-800"
                >
                  {q.label}
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {q.options.map((opt) => {
                    const active = answers[q.key] === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setAnswers({ ...answers, [q.key]: opt })}
                        className={`rounded-md border px-2.5 py-1 text-xs transition-colors ${
                          active
                            ? "border-slate-900 bg-slate-900 text-white"
                            : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                <input
                  id={`discover-${q.key}`}
                  type="text"
                  required
                  value={answers[q.key]}
                  onChange={(e) => setAnswers({ ...answers, [q.key]: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:border-blue-600 focus:outline-none"
                  placeholder="Or type your own answer..."
                />
              </div>
            ))}

            <div className="space-y-1.5">
              <label
                htmlFor="discover-dreamImpact"
                className="block text-xs font-semibold text-slate-800"
              >
                10. What matters most to you in your future career?
              </label>
              <textarea
                id="discover-dreamImpact"
                rows={2}
                required
                value={answers.dreamImpact}
                onChange={(e) => setAnswers({ ...answers, dreamImpact: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                placeholder="e.g. Helping people, creative freedom, steady income, building apps..."
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4" />
            <span>
              {loading
                ? "Analyzing Your 10 Answers..."
                : "Get 3 Fitting Career Paths with Gemini"}
            </span>
          </button>
        </form>

        <div className="lg:col-span-6 space-y-6">
          <DiscoveryResultsPanel
            studentName={state.profile.name}
            targetTrack={state.targetTrack}
            discoveryResult={state.discoveryResult}
            selectingTrack={selectingTrack}
            onSelectTrackAndBuild={handlePickTrackAndBuildRoadmap}
            onNavigate={onNavigate}
          />
        </div>
      </div>
    </div>
  );
}
