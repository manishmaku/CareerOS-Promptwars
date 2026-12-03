import { useEffect, useState } from "react";
import { ArrowRight, Check, Copy, Compass, RefreshCw, Send } from "lucide-react";
import { apiJobAgentChat, apiJobAgentKit, apiJobAgentMatches } from "../lib/api";
import { CareerBlockId, CareerOSState } from "../types/career";

interface JobAgentBlockProps {
  state: CareerOSState;
  onUpdateJobAgent: (patch: Partial<CareerOSState["jobAgent"]>) => void;
  onNavigate: (block: CareerBlockId) => void;
}

export function JobAgentBlock({ state, onUpdateJobAgent, onNavigate }: JobAgentBlockProps) {
  const [loadingMatches, setLoadingMatches] = useState(false);
  const [loadingKitFor, setLoadingKitFor] = useState<string | null>(null);
  const [selectedRole, setSelectedRole] = useState<string>(
    state.jobAgent.matches[0]?.roleTitle || `${state.targetTrack} Intern`
  );
  const [chatInput, setChatInput] = useState("");
  const [loadingChat, setLoadingChat] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedGuide, setCopiedGuide] = useState(false);

  useEffect(() => {
    setSelectedRole(state.jobAgent.matches[0]?.roleTitle || `${state.targetTrack} Intern`);
  }, [state.targetTrack, state.jobAgent.matches]);

  const handleRefreshMatches = async () => {
    setLoadingMatches(true);
    setError(null);
    try {
      const res = await apiJobAgentMatches(state);
      onUpdateJobAgent({
        readinessSummary: res.readinessSummary,
        readinessStageLabel: res.readinessStageLabel,
        matches: res.matches,
      });
      if (res.matches[0]) setSelectedRole(res.matches[0].roleTitle);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not check readiness right now.");
    } finally {
      setLoadingMatches(false);
    }
  };

  const handleGeneratePitchGuide = async (roleTitle: string) => {
    setLoadingKitFor(roleTitle);
    setSelectedRole(roleTitle);
    setError(null);
    try {
      const kit = await apiJobAgentKit(state, roleTitle);
      onUpdateJobAgent({ applicationKit: kit });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not build intro talking points.");
    } finally {
      setLoadingKitFor(null);
    }
  };

  const handleSendCoach = async (e: React.FormEvent, quickPrompt?: string) => {
    e.preventDefault();
    const messageText = (quickPrompt ?? chatInput).trim();
    if (!messageText || loadingChat) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      role: "user" as const,
      content: messageText,
      createdAt: new Date().toISOString(),
    };
    const nextHistory = [...state.jobAgent.chatHistory, userMsg];
    onUpdateJobAgent({ chatHistory: nextHistory });
    if (!quickPrompt) setChatInput("");
    setLoadingChat(true);
    setError(null);

    try {
      const res = await apiJobAgentChat(
        state,
        selectedRole,
        nextHistory.map((m) => ({ role: m.role, content: m.content })),
        messageText
      );
      onUpdateJobAgent({
        chatHistory: [
          ...nextHistory,
          {
            id: `a-${Date.now()}`,
            role: "assistant",
            content: res.reply,
            createdAt: new Date().toISOString(),
          },
        ],
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reach Career Agent.");
    } finally {
      setLoadingChat(false);
    }
  };

  const handleCopyGuide = async () => {
    if (!state.jobAgent.applicationKit) return;
    const text = `${state.jobAgent.applicationKit.headline}\n\nHow to Explain Your Work:\n${state.jobAgent.applicationKit.resumeBullets
      .map((b) => `- ${b}`)
      .join("\n")}\n\nMentor / Team Intro Note:\n${state.jobAgent.applicationKit.outreachMessage}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedGuide(true);
      setTimeout(() => setCopiedGuide(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const completedSteps = state.roadmap.milestones.filter((m) => m.completed).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-slate-500">
            <strong className="text-slate-900">{state.jobAgent.readinessStageLabel}</strong> · Student readiness &amp; identity guide
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">
            Student Readiness &amp; Career Guide
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            <strong>Built for students, not job seekers.</strong> Check what to learn first, how to explain your projects, and which fellowships or starter roles fit your stage.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRefreshMatches}
          disabled={loadingMatches}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60 whitespace-nowrap shrink-0"
        >
          <RefreshCw
            aria-hidden="true"
            className={`h-4 w-4 ${loadingMatches ? "animate-spin motion-reduce:animate-none" : ""}`}
          />
          <span>{loadingMatches ? "Checking Readiness..." : "Check Readiness & Next Paths"}</span>
        </button>
      </div>

      {/* Honest Stage Readiness Guidance Banner */}
      <section className="rounded-xl border border-blue-200 bg-blue-50/60 p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <div className="text-xs font-semibold text-blue-800">
            Honest Readiness Check · {completedSteps}/{state.roadmap.milestones.length} steps &amp;{" "}
            {state.projects.length} projects
          </div>
          <p className="text-sm text-slate-800 leading-relaxed">
            {state.jobAgent.readinessSummary}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate(state.brainPlan.rightNowAction.targetBlock)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-blue-300 bg-white px-3.5 py-2 text-xs font-medium text-blue-900 hover:bg-blue-50 whitespace-nowrap shrink-0"
        >
          <span>Do Next Step First</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Target Roles & How to Explain Your Work */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-3">
              <h2 className="font-display text-base font-bold text-slate-900">
                Future Paths &amp; Fellowships You&apos;re Growing Toward
              </h2>
              <span className="font-mono text-xs tabular-nums text-slate-500">
                {state.projects.length} projects · {completedSteps} steps
              </span>
            </div>

            {state.jobAgent.matches.length === 0 ? (
              <div className="p-8 text-center space-y-3">
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Click <strong>&quot;Check Readiness &amp; Next Paths&quot;</strong> above to see which student fellowships, internships, or next steps fit your stage—and what to learn first.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {state.jobAgent.matches.map((match) => (
                  <div key={match.id} className="p-6 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="text-xs text-slate-500">
                          {match.companyType} ·{" "}
                          <strong className="font-medium text-slate-800">{match.matchLevel}</strong>
                        </div>
                        <h3 className="mt-0.5 font-display text-lg font-bold text-slate-900">
                          {match.roleTitle}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleGeneratePitchGuide(match.roleTitle)}
                        disabled={loadingKitFor === match.roleTitle}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-60 whitespace-nowrap shrink-0"
                      >
                        <Compass className="h-3.5 w-3.5" />
                        <span>
                          {loadingKitFor === match.roleTitle
                            ? "Preparing..."
                            : "How to Explain My Work"}
                        </span>
                      </button>
                    </div>

                    <p className="text-sm text-slate-700">{match.whyYouMatch}</p>

                    <div className="grid grid-cols-1 gap-2 text-xs text-slate-600 sm:grid-cols-2 border-t border-slate-100 pt-3">
                      <div>
                        <strong className="font-semibold text-slate-900">Learn or build first: </strong>
                        {match.missingBeforeApplying}
                      </div>
                      <div>
                        <strong className="font-semibold text-slate-900">Project to showcase: </strong>
                        {match.recommendedProjectToHighlight}
                      </div>
                    </div>

                    <div className="rounded-lg bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700">
                      <strong className="font-semibold text-slate-900">Your student intro: </strong>
                      &ldquo;{match.tailoredPitch}&rdquo;
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {state.jobAgent.applicationKit && (
            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs text-slate-500">
                    Student Identity · LinkedIn &amp; GitHub Headline
                  </div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    {state.jobAgent.applicationKit.headline}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={handleCopyGuide}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  {copiedGuide ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy Notes</span>
                    </>
                  )}
                </button>
              </div>

              <div className="border-t border-slate-100 pt-3">
                <div className="text-xs font-semibold text-slate-800">
                  How to Explain What You Learned &amp; Built
                </div>
                <ul className="mt-2 space-y-1.5 text-sm text-slate-700 list-disc list-inside">
                  {state.jobAgent.applicationKit.resumeBullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-slate-100 pt-3">
                <div className="text-xs font-semibold text-slate-800">
                  LinkedIn &amp; Mentor Intro Note
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                  {state.jobAgent.applicationKit.outreachMessage}
                </p>
              </div>

              <div className="text-xs text-slate-600 border-t border-slate-100 pt-3">
                <strong className="font-semibold text-slate-900">How to stand out as a student: </strong>
                {state.jobAgent.applicationKit.recruiterScreeningTip}
              </div>
            </div>
          )}
        </div>

        {/* Right: Guided Readiness & Practice Drills */}
        <div className="lg:col-span-5 flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden h-[600px]">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="font-display text-base font-bold text-slate-900">
              Student Readiness &amp; Mock Practice
            </h2>
            <p className="text-xs text-slate-500 truncate">
              Focus: <strong className="text-slate-700">{selectedRole}</strong>
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 border-b border-slate-100 bg-slate-50 px-4 py-2.5">
            <button
              type="button"
              onClick={(e) =>
                handleSendCoach(
                  e,
                  "Be honest: what exact 2 skills or project steps should I finish before aiming for internships or fellowships?"
                )
              }
              className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              Am I ready yet?
            </button>
            <button
              type="button"
              onClick={(e) =>
                handleSendCoach(
                  e,
                  `Ask me 1 realistic beginner question about "${
                    state.projects[0]?.title || state.targetTrack
                  }" and coach my answer.`
                )
              }
              className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              Practice explaining my work
            </button>
            <button
              type="button"
              onClick={(e) =>
                handleSendCoach(
                  e,
                  "What is the biggest gap holding me back this month, and how do I fix it?"
                )
              }
              className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              Spot my biggest gap
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4" aria-live="polite">
            {state.jobAgent.chatHistory.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[88%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === "user"
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-800"
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {loadingChat && (
              <div className="text-xs text-slate-500">
                Checking your roadmap, skills, and projects...
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => handleSendCoach(e)}
            className="border-t border-slate-200 p-3 flex items-center gap-2"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              aria-label="Practice your answer or ask Career Agent"
              placeholder="Practice your answer or ask what to work on next..."
              className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loadingChat || !chatInput.trim()}
              className="rounded-lg bg-slate-900 p-2.5 text-white hover:bg-slate-800 disabled:opacity-50 shrink-0"
              aria-label="Send reply to Career Agent"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
