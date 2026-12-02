import { describe, expect, it, vi } from "vitest";
import { ZERO_CLARITY_STARTER_STATE } from "../data/initialState";
import {
  apiCompanionChat,
  apiCritiqueGitHubPortfolio,
  apiDiscoverInterests,
  apiDiscoverOpportunities,
  apiFetchGitHubPortfolio,
  apiGenerateLearningPlan,
  apiGenerateProjects,
  apiGenerateRoadmap,
  apiJobAgentChat,
  apiJobAgentKit,
  apiJobAgentMatches,
  apiRefreshBrainPlan,
} from "./api";

function mockFetchOk(payload: unknown) {
  return vi.spyOn(globalThis, "fetch").mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => payload,
  } as Response);
}

describe("CareerOS API client", () => {
  it("calls discovery, roadmap, learning plan, projects, and opportunities endpoints with JSON bodies", async () => {
    const spy = mockFetchOk({ ok: true });
    const { profile, discoveryAnswers, skills } = ZERO_CLARITY_STARTER_STATE;

    await apiDiscoverInterests(profile, discoveryAnswers);
    expect(spy).toHaveBeenLastCalledWith(
      "/api/career/discover",
      expect.objectContaining({ method: "POST" })
    );

    await apiGenerateRoadmap(profile, "UI Engineer");
    expect(spy).toHaveBeenLastCalledWith(
      "/api/career/roadmap",
      expect.objectContaining({ method: "POST" })
    );

    await apiGenerateLearningPlan(profile, "UI Engineer", skills);
    expect(spy).toHaveBeenLastCalledWith(
      "/api/career/learning-plan",
      expect.objectContaining({ method: "POST" })
    );

    await apiGenerateProjects(profile, "UI Engineer", skills);
    expect(spy).toHaveBeenLastCalledWith(
      "/api/career/projects",
      expect.objectContaining({ method: "POST" })
    );

    await apiDiscoverOpportunities(profile, "UI Engineer");
    expect(spy).toHaveBeenLastCalledWith(
      "/api/career/opportunities",
      expect.objectContaining({ method: "POST" })
    );
  });

  it("calls GitHub, Brain, Companion, and all 3 Career Agent modes cleanly", async () => {
    const spy = mockFetchOk({ ok: true });

    await apiFetchGitHubPortfolio(" octocat ");
    expect(spy).toHaveBeenCalledWith("/api/github/octocat");

    await apiCritiqueGitHubPortfolio("UI Engineer", {
      profile: {
        login: "octocat",
        name: "The Octocat",
        bio: "",
        publicRepos: 2,
        followers: 10,
        avatarUrl: "https://example.com/a.png",
        htmlUrl: "https://github.com/octocat",
      },
      repos: [],
    });
    expect(spy).toHaveBeenLastCalledWith(
      "/api/career/github-critique",
      expect.objectContaining({ method: "POST" })
    );

    await apiJobAgentMatches(ZERO_CLARITY_STARTER_STATE);
    await apiJobAgentKit(ZERO_CLARITY_STARTER_STATE, "UI Intern");
    await apiJobAgentChat(ZERO_CLARITY_STARTER_STATE, "UI Intern", [], "Am I ready?");
    await apiRefreshBrainPlan(ZERO_CLARITY_STARTER_STATE);
    await apiCompanionChat(ZERO_CLARITY_STARTER_STATE, "home", [], "Next step?");

    expect(spy).toHaveBeenCalledTimes(7);
  });

  it("throws clean server error messages on non-2xx responses", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: false,
      status: 429,
      json: async () => ({ error: "Rate limit hit. Wait a few seconds." }),
    } as Response);

    await expect(
      apiDiscoverInterests(
        ZERO_CLARITY_STARTER_STATE.profile,
        ZERO_CLARITY_STARTER_STATE.discoveryAnswers
      )
    ).rejects.toThrow("Rate limit hit. Wait a few seconds.");

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: false,
      status: 404,
      json: async () => ({}),
    } as Response);

    await expect(apiFetchGitHubPortfolio("missing-user")).rejects.toThrow(
      "Could not load GitHub profile."
    );
  });
});
