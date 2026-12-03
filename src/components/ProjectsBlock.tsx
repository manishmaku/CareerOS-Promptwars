import { useEffect, useState } from "react";
import { Check, Copy, ExternalLink, FolderGit2, RefreshCw, Sparkles, Star } from "lucide-react";
import {
  apiCritiqueGitHubPortfolio,
  apiFetchGitHubPortfolio,
  apiGenerateProjects,
} from "../lib/api";
import { safeHttpUrl } from "../lib/url";
import { CareerOSState, GitHubCritique, ProjectIdea, ProjectStatus } from "../types/career";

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

  const [githubInput, setGithubInput] = useState(state.profile.githubUsername || "octocat");
  const [loadingGithub, setLoadingGithub] = useState(false);
  const [loadingCritique, setLoadingCritique] = useState(false);
  const [githubError, setGithubError] = useState<string | null>(null);

  const [activeReadmeId, setActiveReadmeId] = useState<string | null>(
    state.projects[0]?.id ?? null
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setGithubInput(state.profile.githubUsername || "octocat");
  }, [state.profile.githubUsername]);

  useEffect(() => {
    if (state.projects.length > 0 && !state.projects.some((p) => p.id === activeReadmeId)) {
      setActiveReadmeId(state.projects[0].id);
    }
  }, [state.projects, activeReadmeId]);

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

  const handleFetchGithub = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = githubInput.trim();
    if (!cleaned) return;
    setLoadingGithub(true);
    setGithubError(null);
    try {
      const result = await apiFetchGitHubPortfolio(cleaned);
      onSetGitHubData(result, cleaned);
    } catch (err) {
      setGithubError(err instanceof Error ? err.message : "Failed to connect GitHub profile.");
    } finally {
      setLoadingGithub(false);
    }
  };

  const handleCritiqueGithub = async () => {
    if (!state.githubData) return;
    setLoadingCritique(true);
    setGithubError(null);
    try {
      const res = await apiCritiqueGitHubPortfolio(state.targetTrack, state.githubData);
      onSetGitHubCritique({
        ...res,
        generatedAt: new Date().toISOString(),
      });
    } catch (err) {
      setGithubError(err instanceof Error ? err.message : "Failed to review GitHub portfolio.");
    } finally {
      setLoadingCritique(false);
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
            <strong className="text-slate-900">{state.projects.filter((p) => p.status === "Shipped").length} built</strong> · Matched to your skills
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

      {projectsError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {projectsError}
        </div>
      )}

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
                    {proj.buildSteps.map((step, idx) => (
                      <li key={idx}>{step}</li>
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

          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex items-center gap-2">
              <FolderGit2 className="h-4 w-4 text-slate-700" />
              <h3 className="font-display text-base font-bold text-slate-900">
                Public GitHub Portfolio Sync
              </h3>
            </div>
            <p className="text-xs text-slate-600">
              Enter any public GitHub username to pull live repositories and run a Gemini portfolio review.
            </p>

            <form onSubmit={handleFetchGithub} className="flex items-center gap-2">
              <input
                type="text"
                value={githubInput}
                onChange={(e) => setGithubInput(e.target.value)}
                aria-label="Public GitHub username"
                placeholder="GitHub username (e.g. octocat)"
                className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
              <button
                type="submit"
                disabled={loadingGithub}
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                {loadingGithub ? "Loading..." : "Sync GitHub"}
              </button>
            </form>

            {githubError && (
              <div role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {githubError}
              </div>
            )}

            {state.githubData && (
              <div className="border-t border-slate-100 pt-4 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={state.githubData.profile.avatarUrl}
                      alt={state.githubData.profile.name}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="h-10 w-10 rounded-lg object-cover bg-slate-100 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 truncate">
                        {state.githubData.profile.name}
                      </div>
                      <div className="text-xs font-mono tabular-nums text-slate-500">
                        @{state.githubData.profile.login} ·{" "}
                        {state.githubData.profile.publicRepos} public repos
                      </div>
                    </div>
                  </div>
                  <a
                    href={safeHttpUrl(state.githubData.profile.htmlUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-medium text-blue-700 hover:underline inline-flex items-center gap-1 shrink-0"
                  >
                    <span>Profile</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>

                <ul className="divide-y divide-slate-100">
                  {state.githubData.repos.slice(0, 4).map((repo) => (
                    <li key={repo.id} className="py-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <a
                          href={safeHttpUrl(repo.url)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm font-medium text-slate-900 hover:text-blue-700 truncate"
                        >
                          {repo.name}
                        </a>
                        <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-slate-500 shrink-0">
                          <span>{repo.language}</span>
                          <span className="inline-flex items-center gap-0.5">
                            <Star className="h-3 w-3" />
                            {repo.stars}
                          </span>
                        </div>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500 line-clamp-1">
                        {repo.description}
                      </p>
                    </li>
                  ))}
                </ul>

                <div className="border-t border-slate-100 pt-3 space-y-3">
                  <button
                    type="button"
                    onClick={handleCritiqueGithub}
                    disabled={loadingCritique}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-60"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-blue-700" />
                    <span>
                      {loadingCritique
                        ? "Reviewing Repositories..."
                        : "Critique My GitHub Repos with Gemini"}
                    </span>
                  </button>

                  {state.githubCritique && (
                    <div className="space-y-2 text-xs text-slate-700 bg-slate-50 rounded-lg p-3.5">
                      <p className="font-medium text-slate-900">
                        {state.githubCritique.overallVerdict}
                      </p>
                      <p>
                        <span className="font-semibold text-slate-800">Pin first: </span>
                        <span className="font-mono">{state.githubCritique.topRepoToPin}</span>
                      </p>
                      <ul className="list-disc list-inside space-y-1 text-slate-600">
                        {state.githubCritique.improvements.map((tip, i) => (
                          <li key={i}>{tip}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
