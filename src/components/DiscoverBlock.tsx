import { useEffect, useState } from "react";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { apiDiscoverInterests, apiGenerateRoadmap } from "../lib/api";
import {
  CareerBlockId,
  CareerOSState,
  DiscoveryAnswers,
  DiscoveryResult,
  MilestoneItem,
} from "../types/career";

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

const VALID_BLOCKS: CareerBlockId[] = [
  "discover",
  "learn",
  "projects",
  "opportunities",
  "job-agent",
];

const QUICK_QUESTIONS: Array<{
  key: keyof DiscoveryAnswers;
  label: string;
  options: string[];
}> = [
  {
    key: "favoriteSubjects",
    label: "1. Favourite subjects in school or college",
    options: [
      "Mathematics & Logic",
      "Computer Science & Tech",
      "Visual Arts & Design",
      "Science & Experiments",
      "Business & Economics",
      "Writing & Languages",
    ],
  },
  {
    key: "naturalStrength",
    label: "2. What people praise you for naturally",
    options: [
      "Solving tricky puzzles",
      "Explaining things clearly",
      "Organizing people & events",
      "Creative visual design",
      "Building & fixing tools",
      "Spotting patterns in numbers",
    ],
  },
  {
    key: "enjoyedActivities",
    label: "3. Weekend activity where time flies",
    options: [
      "Sketching layouts or posters",
      "Tinkering with apps or code",
      "Organizing club or group plans",
      "Researching how things work",
      "Analyzing stats or strategy games",
    ],
  },
  {
    key: "problemStyle",
    label: "4. How you tackle a messy problem",
    options: [
      "Draw it out visually first",
      "Break into step-by-step logic",
      "Talk to people to understand it",
      "Look at data & examples",
    ],
  },
  {
    key: "workEnvironment",
    label: "5. Preferred daily work style",
    options: [
      "Solo deep focus on screen",
      "Collaborating with a small creative team",
      "Mixing solo focus and teamwork",
      "Leading projects & talking to users",
    ],
  },
  {
    key: "mathCodingComfort",
    label: "6. Current comfort with coding or math",
    options: [
      "Zero coding yet — total beginner",
      "Basic HTML/Python or spreadsheets",
      "Comfortable building small projects",
      "Love math & algorithms",
    ],
  },
  {
    key: "proudOutput",
    label: "7. What you would feel proudest creating",
    options: [
      "A helpful web or mobile app",
      "A clean product design or brand",
      "A clear data insight or chart",
      "A student business or community project",
    ],
  },
  {
    key: "currentStage",
    label: "8. Your current academic stage",
    options: [
      "Just finished Class 10 / Choosing stream",
      "Class 11–12 / Pre-college",
      "1st Year B.Tech CSE (Completed 12th, Unsure Where to Start)",
      "1st–2nd Year College (Unsure of Career)",
      "3rd–4th Year / Career Ready",
    ],
  },
  {
    key: "weeklyTimeBudget",
    label: "9. Realistic weekly time you can commit",
    options: ["4–6 hrs/week", "6–10 hrs/week", "10–15 hrs/week", "15+ hrs/week"],
  },
];

export function DiscoverBlock({
  state,
  onSaveDiscovery,
  onSelectTrack,
  onReplaceRoadmap,
  onNavigate,
}: DiscoverBlockProps) {
  const [answers, setAnswers] = useState<DiscoveryAnswers>(state.discoveryAnswers);
  const [loading, setLoading] = useState(false);
  const [selectingTrack, setSelectingTrack] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setAnswers(state.discoveryAnswers);
  }, [state.discoveryAnswers]);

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
      const formatted: MilestoneItem[] = roadmapData.milestones.map((m) => ({
        ...m,
        linkedBlock: VALID_BLOCKS.includes(m.linkedBlock as CareerBlockId)
          ? (m.linkedBlock as CareerBlockId)
          : "learn",
        completed: false,
      }));
      onReplaceRoadmap(
        roadmapData.roadmapTitle,
        roadmapData.plainEnglishOverview,
        formatted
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
            <strong>Tap your choices below.</strong> Gemini suggests <strong>3 fitting paths</strong> and builds your roadmap automatically.
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: 10 Quick Tap-or-Type Questions */}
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
            {QUICK_QUESTIONS.map((q) => (
              <div key={q.key} className="space-y-2">
                <label htmlFor={`discover-${q.key}`} className="block text-xs font-semibold text-slate-800">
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
              <label htmlFor="discover-dreamImpact" className="block text-xs font-semibold text-slate-800">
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
              {loading ? "Analyzing Your 10 Answers..." : "Get 3 Fitting Career Paths with Gemini"}
            </span>
          </button>
        </form>

        {/* Right: Discovered Insights & 3 Fitting Career Paths */}
        <div className="lg:col-span-6 space-y-6">
          {!state.discoveryResult ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center space-y-3">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Ready for your 3 personalized paths
              </h3>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Tap or edit any of the 10 quick answers on the left and submit. Gemini will suggest 3 fitting streams or career paths, explain why each fits, and give you a 2-hour test drive.
              </p>
            </div>
          ) : (
            <>
              <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                <div>
                  <div className="text-xs font-medium text-slate-500">
                    Personalized Insights · {state.profile.name}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-800">
                    {state.discoveryResult.summary}
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    {state.discoveryResult.clarityInsight}
                  </p>
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <div className="text-xs font-semibold text-slate-700">
                    Strengths Observed From Your Answers
                  </div>
                  <div className="mt-2 divide-y divide-slate-100">
                    {state.discoveryResult.discoveredTraits.map((t, idx) => (
                      <div key={idx} className="py-2 text-sm">
                        <span className="font-semibold text-slate-900">{t.trait}</span>
                        <span className="text-slate-400"> · </span>
                        <span className="text-slate-600">{t.evidence}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                {state.discoveryResult.recommendedTracks.map((track, index) => {
                  const isSelected = state.targetTrack === track.title;
                  const isBuilding = selectingTrack === track.title;
                  return (
                    <div
                      key={track.id}
                      className={`rounded-xl border bg-white p-6 space-y-4 ${
                        isSelected ? "border-blue-600" : "border-slate-200"
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="text-xs font-mono tabular-nums text-slate-500">
                            Path 0{index + 1} · {track.entryRoles.join(" / ")}
                          </div>
                          <h3 className="mt-1 font-display text-lg font-bold text-slate-900">
                            {track.title}
                          </h3>
                        </div>
                        <button
                          type="button"
                          disabled={Boolean(selectingTrack)}
                          onClick={() => handlePickTrackAndBuildRoadmap(track.title)}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 disabled:opacity-60 ${
                            isSelected
                              ? "bg-blue-700 text-white"
                              : "bg-slate-900 text-white hover:bg-slate-800"
                          }`}
                        >
                          {isSelected && <Check className="h-3.5 w-3.5" />}
                          <span>
                            {isBuilding
                              ? "Building Roadmap..."
                              : isSelected
                              ? "Selected · Rebuild Roadmap"
                              : "Pick Path & Build Roadmap"}
                          </span>
                        </button>
                      </div>

                      <div className="space-y-2.5 text-sm text-slate-600 border-t border-slate-100 pt-3">
                        <div>
                          <span className="text-xs font-semibold text-slate-800">Why It Fits You: </span>
                          {track.fitReason}
                        </div>
                        <div>
                          <span className="text-xs font-semibold text-slate-800">
                            What Daily Work Feels Like:{" "}
                          </span>
                          {track.dayInTheLife}
                        </div>
                        <div className="text-xs text-slate-600">
                          <span className="font-semibold text-slate-800">Core Skills: </span>
                          {track.coreSkills.join(" · ")}
                        </div>
                      </div>

                      <div className="border-t border-slate-100 pt-3 flex flex-wrap items-center justify-between gap-3">
                        <div className="text-xs text-slate-600">
                          <span className="font-semibold text-slate-800">2-Hour Test Drive: </span>
                          {track.twoHourTestDrive}
                        </div>
                        {isSelected && (
                          <button
                            type="button"
                            onClick={() => onNavigate("roadmap")}
                            className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline whitespace-nowrap shrink-0"
                          >
                            <span>Open Roadmap</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
