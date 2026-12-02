import { Router } from "express";
import { extractApiErrorInfo } from "../gemini.ts";
import { isValidGitHubUsername } from "../validation.ts";

export const githubRouter = Router();

githubRouter.get("/:username", async (req, res) => {
  const username = req.params.username.trim();
  if (!isValidGitHubUsername(username)) {
    return res.status(400).json({ error: "Please enter a valid GitHub username." });
  }

  try {
    const headers: Record<string, string> = {
      "User-Agent": "CareerOS-Student-Portfolio",
      Accept: "application/vnd.github+json",
    };

    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
        headers,
        signal: AbortSignal.timeout(8000),
      }),
      fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=8`,
        {
          headers,
          signal: AbortSignal.timeout(8000),
        }
      ),
    ]);

    if (userRes.status === 404) {
      return res.status(404).json({ error: `GitHub user "${username}" was not found.` });
    }
    if (!userRes.ok) {
      return res
        .status(userRes.status)
        .json({ error: "GitHub API is temporarily unavailable. Try again shortly." });
    }

    const userData = (await userRes.json()) as {
      login: string;
      name: string | null;
      bio: string | null;
      public_repos: number;
      followers: number;
      avatar_url: string;
      html_url: string;
    };

    const reposRaw = reposRes.ok
      ? ((await reposRes.json()) as Array<{
          id: number;
          name: string;
          description: string | null;
          language: string | null;
          stargazers_count: number;
          html_url: string;
          updated_at: string;
          fork: boolean;
        }>)
      : [];

    res.json({
      profile: {
        login: userData.login,
        name: userData.name || userData.login,
        bio: userData.bio || "",
        publicRepos: userData.public_repos,
        followers: userData.followers,
        avatarUrl: userData.avatar_url,
        htmlUrl: userData.html_url,
      },
      repos: reposRaw
        .filter((r) => !r.fork)
        .slice(0, 6)
        .map((r) => ({
          id: r.id,
          name: r.name,
          description: r.description || "No repository description added yet.",
          language: r.language || "Mixed",
          stars: r.stargazers_count,
          url: r.html_url,
          updatedAt: r.updated_at,
        })),
    });
  } catch (err) {
    const { status, message } = extractApiErrorInfo(err);
    res.status(status).json({ error: message });
  }
});
