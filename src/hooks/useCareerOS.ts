import { useCallback, useEffect, useMemo, useState } from "react";
import { ZERO_CLARITY_STARTER_STATE } from "../data/initialState";
import {
  CareerOSState,
  DiscoveryAnswers,
  GitHubCritique,
  JobAgentChatMessage,
  OpportunityItem,
  ProjectStatus,
  StudentProfile,
  StudentSkill,
} from "../types/career";

const STORAGE_KEY = "careeros_student_memory_v3";

function loadInitialState(): CareerOSState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return ZERO_CLARITY_STARTER_STATE;
    const parsed = JSON.parse(raw) as Partial<CareerOSState>;
    if (!parsed?.profile?.name || !parsed?.roadmap?.milestones) {
      return ZERO_CLARITY_STARTER_STATE;
    }
    return {
      ...ZERO_CLARITY_STARTER_STATE,
      ...parsed,
      profile: { ...ZERO_CLARITY_STARTER_STATE.profile, ...parsed.profile },
      discoveryAnswers: {
        ...ZERO_CLARITY_STARTER_STATE.discoveryAnswers,
        ...(parsed.discoveryAnswers || {}),
      },
      jobAgent: {
        ...ZERO_CLARITY_STARTER_STATE.jobAgent,
        ...(parsed.jobAgent || {}),
      },
      brainPlan: {
        ...ZERO_CLARITY_STARTER_STATE.brainPlan,
        ...(parsed.brainPlan || {}),
      },
      githubCritique: parsed.githubCritique ?? null,
      companionChat:
        Array.isArray(parsed.companionChat) && parsed.companionChat.length > 0
          ? parsed.companionChat
          : ZERO_CLARITY_STARTER_STATE.companionChat,
    };
  } catch {
    return ZERO_CLARITY_STARTER_STATE;
  }
}

export function useCareerOS() {
  const [state, setState] = useState<CareerOSState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  const updateProfile = useCallback((patch: Partial<StudentProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  }, []);

  const setTargetTrack = useCallback((track: string) => {
    setState((prev) => ({
      ...prev,
      targetTrack: track,
      profile: {
        ...prev.profile,
        confusionLevel:
          track === "Undecided Explorer" ? "Completely Lost" : "Focused on Track",
      },
    }));
  }, []);

  const updateDiscovery = useCallback(
    (answers: DiscoveryAnswers, result: CareerOSState["discoveryResult"]) => {
      setState((prev) => ({
        ...prev,
        discoveryAnswers: answers,
        discoveryResult: result,
      }));
    },
    []
  );

  const toggleMilestone = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      roadmap: {
        ...prev.roadmap,
        milestones: prev.roadmap.milestones.map((m) =>
          m.id === id ? { ...m, completed: !m.completed } : m
        ),
      },
    }));
  }, []);

  const replaceRoadmap = useCallback(
    (
      roadmapTitle: string,
      plainEnglishOverview: string,
      milestones: CareerOSState["roadmap"]["milestones"]
    ) => {
      setState((prev) => ({
        ...prev,
        roadmap: {
          roadmapTitle,
          plainEnglishOverview,
          milestones,
          generatedAt: new Date().toISOString(),
        },
      }));
    },
    []
  );

  const updateSkills = useCallback((skills: StudentSkill[]) => {
    setState((prev) => ({ ...prev, skills }));
  }, []);

  const replaceLearningPlan = useCallback((plan: CareerOSState["learningPlan"]) => {
    setState((prev) => ({ ...prev, learningPlan: plan }));
  }, []);

  const toggleDailyTask = useCallback((dayLabel: string) => {
    setState((prev) => ({
      ...prev,
      learningPlan: {
        ...prev.learningPlan,
        dailyPlan: prev.learningPlan.dailyPlan.map((d) =>
          d.dayLabel === dayLabel ? { ...d, completed: !d.completed } : d
        ),
      },
    }));
  }, []);

  const replaceProjects = useCallback((projects: CareerOSState["projects"]) => {
    setState((prev) => ({ ...prev, projects }));
  }, []);

  const updateProjectStatus = useCallback(
    (projectId: string, status: ProjectStatus, repoUrl?: string) => {
      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === projectId ? { ...p, status, repoUrl: repoUrl ?? p.repoUrl } : p
        ),
      }));
    },
    []
  );

  const setGitHubData = useCallback((githubData: CareerOSState["githubData"], username?: string) => {
    setState((prev) => ({
      ...prev,
      githubData,
      githubCritique: null,
      profile: username ? { ...prev.profile, githubUsername: username } : prev.profile,
    }));
  }, []);

  const setGitHubCritique = useCallback((githubCritique: GitHubCritique | null) => {
    setState((prev) => ({ ...prev, githubCritique }));
  }, []);

  const mergeOpportunities = useCallback((incoming: OpportunityItem[]) => {
    setState((prev) => {
      const existingByTitle = new Map(prev.opportunities.map((o) => [o.title.toLowerCase(), o]));
      const merged = [...prev.opportunities];
      for (const item of incoming) {
        if (!existingByTitle.has(item.title.toLowerCase())) {
          merged.unshift(item);
        }
      }
      return { ...prev, opportunities: merged };
    });
  }, []);

  const toggleOpportunityFlag = useCallback(
    (id: string, field: "saved" | "reminderEnabled" | "applied") => {
      setState((prev) => ({
        ...prev,
        opportunities: prev.opportunities.map((o) =>
          o.id === id ? { ...o, [field]: !o[field] } : o
        ),
      }));
    },
    []
  );

  const updateJobAgent = useCallback((patch: Partial<CareerOSState["jobAgent"]>) => {
    setState((prev) => ({
      ...prev,
      jobAgent: { ...prev.jobAgent, ...patch },
    }));
  }, []);

  const toggleWeeklyTask = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      brainPlan: {
        ...prev.brainPlan,
        weeklyPlan: prev.brainPlan.weeklyPlan.map((t) =>
          t.id === id ? { ...t, completed: !t.completed } : t
        ),
      },
    }));
  }, []);

  const replaceBrainPlan = useCallback((brainPlan: CareerOSState["brainPlan"]) => {
    setState((prev) => ({ ...prev, brainPlan }));
  }, []);

  const setCompanionChat = useCallback((companionChat: JobAgentChatMessage[]) => {
    setState((prev) => ({ ...prev, companionChat }));
  }, []);

  const metrics = useMemo(() => {
    const totalMilestones = state.roadmap.milestones.length;
    const completedMilestones = state.roadmap.milestones.filter((m) => m.completed).length;
    const shippedProjects = state.projects.filter((p) => p.status === "Shipped").length;
    const activeProjects = state.projects.filter((p) => p.status === "Building").length;
    const activeReminders = state.opportunities.filter((o) => o.reminderEnabled && !o.applied).length;
    const appliedCount = state.opportunities.filter((o) => o.applied).length;
    const weeklyCompleted = state.brainPlan.weeklyPlan.filter((w) => w.completed).length;
    const weeklyTotal = state.brainPlan.weeklyPlan.length;

    let journeyStage = 0;
    const hasClarity = state.discoveryResult !== null || state.targetTrack !== "Undecided Explorer";
    const hasFoundations =
      completedMilestones >= 2 ||
      state.learningPlan.dailyPlan.filter((d) => d.completed).length >= 2;
    const hasProof = shippedProjects >= 1 || (state.githubData?.repos?.length ?? 0) >= 2;
    const hasOpportunityAction = appliedCount >= 1 || activeReminders >= 2;
    const hasJobMomentum =
      state.jobAgent.applicationKit !== null &&
      totalMilestones > 0 &&
      completedMilestones >= Math.max(1, totalMilestones - 1) &&
      shippedProjects >= 1;

    if (hasClarity) journeyStage = 1;
    if (hasClarity && hasFoundations) journeyStage = 2;
    if (hasClarity && hasFoundations && (hasProof || activeProjects >= 1)) journeyStage = 3;
    if (journeyStage >= 3 && hasOpportunityAction && shippedProjects >= 1) journeyStage = 4;
    if (journeyStage >= 4 && hasJobMomentum) journeyStage = 5;

    return {
      totalMilestones,
      completedMilestones,
      shippedProjects,
      activeProjects,
      activeReminders,
      appliedCount,
      weeklyCompleted,
      weeklyTotal,
      journeyStage,
    };
  }, [state]);

  return {
    state,
    metrics,
    updateProfile,
    setTargetTrack,
    updateDiscovery,
    toggleMilestone,
    replaceRoadmap,
    updateSkills,
    replaceLearningPlan,
    toggleDailyTask,
    replaceProjects,
    updateProjectStatus,
    setGitHubData,
    setGitHubCritique,
    mergeOpportunities,
    toggleOpportunityFlag,
    updateJobAgent,
    toggleWeeklyTask,
    replaceBrainPlan,
    setCompanionChat,
    clearAllData: () => {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
      setState(ZERO_CLARITY_STARTER_STATE);
    },
  };
}
