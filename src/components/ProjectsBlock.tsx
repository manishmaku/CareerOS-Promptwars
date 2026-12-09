import { useState } from "react";
import { Check, Copy, RefreshCw } from "lucide-react";
import { apiGenerateProjects } from "../lib/api";
import { CareerOSState, GitHubCritique, ProjectIdea, ProjectStatus } from "../types/career";
import { ErrorAlert } from "./ErrorAlert";
import { GitHubPortfolioPanel } from "./GitHubPortfolioPanel";

interface ProjectsBlockProps {
  state: CareerOSState;
  onReplaceProjects: (projects: ProjectIdea[]) => void;
  onUpdateProjectStatus: (id: string, status: ProjectStatus) => void;
  onSetGitHubData: (data: CareerOSState["githubData"], username?: string) => void;
  onSetGitHubCritique: (critique: GitHubCritique | null) => void;
}

const STATUSES: ProjectStatus[] = ["Idea", "Building", "Shipped"];

export function ProjectsBlock({
  state,
  onReplaceProjects,
  onUpdateProjectStatus,
  onSetGitHubData,
  onSetGitHubCritique,
}: ProjectsBlockProps) {
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [projectsError, setProjectsError] = useState<string | null>(null);
  const [activeReadmeId, setActiveReadmeId] = useState<string | null>(
    state.projects[0]?.id ?? null
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleGenerateProjects = async () => {
    setLoadingProjects(true);
    setProjectsError(null);
    try {
      const data = await apiGenerateProjects(
        state.profile,
        state.targetTrack,
        state.skills
      );
      const formatted: ProjectIdea[] = data.projects.map((p) => ({
        ...p,
        status: "Idea",
      }));
      onReplaceProjects(formatted);
      if (formatted[0]) setActiveReadmeId(formatted[0].id);
    } catch (err) {
      setProjectsError(err instanceof Error ? err.message : "Could not generate project ideas.");
    } finally {
      setLoadingProjects(false);
    }
  };

  const handleCopyReadme = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const activeProject = state.projects.find((p) => p.id === activeReadmeId) ?? state.projects[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-slate-500">
            <strong className="text-slate-900">
              {state.projects.filter((p) => p.status === "Shipped").length} built
            </strong>{" "}
            · Matched to your skills
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">
            Projects & GitHub Portfolio
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            <strong>Pick one build,</strong> follow the steps, and sync your GitHub profile.
          </p>
        </div>
        <button
          type="button"
          onClick={handleGenerateProjects}
          disabled={loadingProjects}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60 whitespace-nowrap shrink-0"
        >
          <RefreshCw
            aria-hidden="true"
            className={`h-4 w-4 ${loadingProjects ? "animate-spin motion-reduce:animate-none" : ""}`}
          />
          <span>{loadingProjects ? "Creating Ideas..." : "Get New Project Ideas"}</span>
        </button>
      </div>

      <ErrorAlert message={projectsError} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-4">
          {state.projects.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center space-y-2">
              <h2 className="font-display text-lg font-bold text-slate-900">No project specs yet</h2>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Click <strong>&quot;Get New Project Ideas&quot;</strong> above to get 3 custom project blueprints sized to your skills and weekly pace.
              </p>
            </div>
          ) : (
            state.projects.map((proj) => (
              <div
                key={proj.id}
                className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-mono tabular-nums text-slate-500">
                      {proj.tier} · ~{proj.estimatedDays} days · {proj.techStack.join(" / ")}
                    </div>
                    <h2 className="mt-1 font-display text-lg font-bold text-slate-900">
                      {proj.title}
                    </h2>
                  </div>

                  <div
                    role="group"
                    aria-label={`Project status for ${proj.title}`}
                    className="flex items-center gap-1 rounded-lg bg-slate-100 p-1"
                  >
                    {STATUSES.map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => onUpdateProjectStatus(proj.id, status)}
                        aria-pressed={proj.status === status}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          proj.status === status
                            ? "bg-white text-slate-900 shadow-xs"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>

                <p className="text-sm text-slate-700">{proj.problemStatement}</p>
                <p className="text-xs text-slate-500">
                  <span className="font-semibold text-slate-700">Why it matches you: </span>
                  {proj.whyMatchedToYou}
                </p>

                <div className="border-t border-slate-100 pt-3">
                  <div className="text-xs font-semibold text-slate-700">Step-by-Step Build Plan</div>
                  <ol className="mt-2 space-y-1.5 text-sm text-slate-600 list-decimal list-inside">
                    {proj.buildSteps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                </div>

                <div className="border-t border-slate-100 pt-3 flex items-center justify-between gap-3">
                  <span className="font-mono text-xs text-slate-500">
                    Suggested repo: {proj.githubRepoSlug}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveReadmeId(proj.id)}
                    className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap shrink-0"
                  >
                    Preview GitHub README
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Right Column: README Draft + Live GitHub Portfolio Sync & Critique */}
        <div className="lg:col-span-5 space-y-6">
          {activeProject && (
            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs text-slate-500">GitHub Portfolio Artifact</div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    README.md Draft
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleCopyReadme(activeProject.id, activeProject.readmeTemplate)
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  {copiedId === activeProject.id ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy Markdown</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="max-h-72 overflow-auto rounded-lg bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-100 whitespace-pre-wrap">
                {activeProject.readmeTemplate}
              </pre>
            </div>
          )}

          <GitHubPortfolioPanel
            profileUsername={state.profile.githubUsername}
            targetTrack={state.targetTrack}
            githubData={state.githubData}
            githubCritique={state.githubCritique}
            onSetGitHubData={onSetGitHubData}
            onSetGitHubCritique={onSetGitHubCritique}
          />
        </div>
      </div>
    </div>
  );
}
