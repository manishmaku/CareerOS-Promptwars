import { useState } from "react";
import { ExternalLink, FolderGit2, Sparkles, Star } from "lucide-react";
import { apiCritiqueGitHubPortfolio, apiFetchGitHubPortfolio } from "../lib/api";
import { safeHttpUrl } from "../lib/url";
import { CareerOSState, GitHubCritique } from "../types/career";
import { ErrorAlert } from "./ErrorAlert";

interface GitHubPortfolioPanelProps {
  profileUsername: string;
  targetTrack: string;
  githubData: CareerOSState["githubData"];
  githubCritique: CareerOSState["githubCritique"];
  onSetGitHubData: (data: CareerOSState["githubData"], username?: string) => void;
  onSetGitHubCritique: (critique: GitHubCritique | null) => void;
}

export function GitHubPortfolioPanel({
  profileUsername,
  targetTrack,
  githubData,
  githubCritique,
  onSetGitHubData,
  onSetGitHubCritique,
}: GitHubPortfolioPanelProps) {
  const defaultUsername = profileUsername || "octocat";
  const [githubInput, setGithubInput] = useState(defaultUsername);
  const [prevDefault, setPrevDefault] = useState(defaultUsername);
  const [loadingGithub, setLoadingGithub] = useState(false);
  const [loadingCritique, setLoadingCritique] = useState(false);
  const [githubError, setGithubError] = useState<string | null>(null);

  if (prevDefault !== defaultUsername) {
    setPrevDefault(defaultUsername);
    setGithubInput(defaultUsername);
  }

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
    if (!githubData) return;
    setLoadingCritique(true);
    setGithubError(null);
    try {
      const res = await apiCritiqueGitHubPortfolio(targetTrack, githubData);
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

  return (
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

      <ErrorAlert message={githubError} compact />

      {githubData && (
        <div className="border-t border-slate-100 pt-4 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={githubData.profile.avatarUrl}
                alt={githubData.profile.name}
                decoding="async"
                referrerPolicy="no-referrer"
                className="h-10 w-10 rounded-lg object-cover bg-slate-100 shrink-0"
              />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-900 truncate">
                  {githubData.profile.name}
                </div>
                <div className="text-xs font-mono tabular-nums text-slate-500">
                  @{githubData.profile.login} · {githubData.profile.publicRepos} public repos
                </div>
              </div>
            </div>
            <a
              href={safeHttpUrl(githubData.profile.htmlUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium text-blue-700 hover:underline inline-flex items-center gap-1 shrink-0"
            >
              <span>Profile</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>

          <ul className="divide-y divide-slate-100">
            {githubData.repos.slice(0, 4).map((repo) => (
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
                <p className="mt-0.5 text-xs text-slate-500 line-clamp-1">{repo.description}</p>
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

            {githubCritique && (
              <div className="space-y-2 text-xs text-slate-700 bg-slate-50 rounded-lg p-3.5">
                <p className="font-medium text-slate-900">{githubCritique.overallVerdict}</p>
                <p>
                  <span className="font-semibold text-slate-800">Pin first: </span>
                  <span className="font-mono">{githubCritique.topRepoToPin}</span>
                </p>
                <ul className="list-disc list-inside space-y-1 text-slate-600">
                  {githubCritique.improvements.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
