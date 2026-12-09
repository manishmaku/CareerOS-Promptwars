import {
  ApplicationKit,
  BrainPlanState,
  CareerOSState,
  DiscoveryAnswers,
  DiscoveryResult,
  GitHubRepoSummary,
  GitHubUserSummary,
  JobMatchItem,
  LearningPlanState,
  MilestoneItem,
  OpportunityItem,
  ProjectIdea,
  StudentProfile,
  StudentSkill,
} from "../types/career";

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export async function apiDiscoverInterests(
  profile: StudentProfile,
  answers: DiscoveryAnswers
): Promise<Omit<DiscoveryResult, "generatedAt">> {
  return postJson("/api/career/discover", { profile, answers });
}

export async function apiGenerateRoadmap(
  profile: StudentProfile,
  targetTrack: string
): Promise<{
  roadmapTitle: string;
  plainEnglishOverview: string;
  milestones: Array<Omit<MilestoneItem, "completed">>;
}> {
  return postJson("/api/career/roadmap", { profile, targetTrack });
}

export async function apiGenerateLearningPlan(
  profile: StudentProfile,
  targetTrack: string,
  currentSkills: StudentSkill[]
): Promise<Omit<LearningPlanState, "generatedAt">> {
  return postJson("/api/career/learning-plan", { profile, targetTrack, currentSkills });
}

export async function apiGenerateProjects(
  profile: StudentProfile,
  targetTrack: string,
  currentSkills: StudentSkill[]
): Promise<{ projects: Array<Omit<ProjectIdea, "status">> }> {
  return postJson("/api/career/projects", { profile, targetTrack, currentSkills });
}

export async function apiFetchGitHubPortfolio(username: string): Promise<{
  profile: GitHubUserSummary;
  repos: GitHubRepoSummary[];
}> {
  const res = await fetch(`/api/github/${encodeURIComponent(username.trim())}`);
  const data = (await res.json().catch(() => ({}))) as {
    profile: GitHubUserSummary;
    repos: GitHubRepoSummary[];
    error?: string;
  };
  if (!res.ok) {
    throw new Error(data.error || "Could not load GitHub profile.");
  }
  return data;
}

export async function apiDiscoverOpportunities(
  profile: StudentProfile,
  targetTrack: string
): Promise<{
  opportunities: Array<Omit<OpportunityItem, "saved" | "reminderEnabled" | "applied">>;
  sources: Array<{ title: string; url: string }>;
}> {
  return postJson("/api/career/opportunities", { profile, targetTrack });
}

export async function apiJobAgentMatches(stateSnapshot: CareerOSState): Promise<{
  readinessSummary: string;
  readinessStageLabel: string;
  matches: JobMatchItem[];
}> {
  return postJson("/api/career/job-agent", { mode: "match-roles", stateSnapshot });
}

export async function apiJobAgentKit(
  stateSnapshot: CareerOSState,
  targetRole: string
): Promise<ApplicationKit> {
  return postJson("/api/career/job-agent", {
    mode: "application-kit",
    stateSnapshot,
    targetRole,
  });
}

export async function apiJobAgentChat(
  stateSnapshot: CareerOSState,
  targetRole: string,
  chatHistory: Array<{ role: string; content: string }>,
  userMessage: string
): Promise<{ reply: string }> {
  return postJson("/api/career/job-agent", {
    mode: "chat",
    stateSnapshot,
    targetRole,
    chatHistory,
    userMessage,
  });
}

export async function apiRefreshBrainPlan(
  stateSnapshot: CareerOSState
): Promise<Omit<BrainPlanState, "generatedAt">> {
  return postJson("/api/career/brain-plan", { stateSnapshot });
}

export async function apiCritiqueGitHubPortfolio(
  targetTrack: string,
  githubData: NonNullable<CareerOSState["githubData"]>
): Promise<{
  overallVerdict: string;
  topRepoToPin: string;
  improvements: string[];
}> {
  return postJson("/api/career/github-critique", { targetTrack, githubData });
}

export async function apiCompanionChat(
  stateSnapshot: CareerOSState,
  currentBlock: string,
  chatHistory: Array<{ role: string; content: string }>,
  userMessage: string
): Promise<{ reply: string }> {
  return postJson("/api/career/companion-chat", {
    stateSnapshot,
    currentBlock,
    chatHistory,
    userMessage,
  });
}
