export type CareerBlockId =
  | "home"
  | "journey"
  | "brain"
  | "discover"
  | "roadmap"
  | "learn"
  | "projects"
  | "opportunities"
  | "job-agent";

export type SkillLevel = "None" | "Beginner" | "Intermediate" | "Confident";

export interface StudentSkill {
  name: string;
  level: SkillLevel;
}

export interface StudentProfile {
  name: string;
  year: string;
  major: string;
  location: string;
  weeklyHours: number;
  confusionLevel: "Completely Lost" | "Narrowing Options" | "Focused on Track";
  githubUsername: string;
  bioNote: string;
  avatarUrl: string;
}

export interface DiscoveryAnswers {
  favoriteSubjects: string;
  naturalStrength: string;
  enjoyedActivities: string;
  problemStyle: string;
  workEnvironment: string;
  mathCodingComfort: string;
  proudOutput: string;
  currentStage: string;
  weeklyTimeBudget: string;
  dreamImpact: string;
}

export interface RecommendedTrack {
  id: string;
  title: string;
  fitReason: string;
  dayInTheLife: string;
  coreSkills: string[];
  entryRoles: string[];
  twoHourTestDrive: string;
}

export interface DiscoveryResult {
  summary: string;
  clarityInsight: string;
  discoveredTraits: Array<{ trait: string; evidence: string }>;
  recommendedTracks: RecommendedTrack[];
  generatedAt: string;
}

export interface MilestoneItem {
  id: string;
  phase: string;
  stepNumber: number;
  title: string;
  simpleExplanation: string;
  concreteAction: string;
  deliverable: string;
  estimatedHours: number;
  linkedBlock: CareerBlockId;
  completed: boolean;
}

export interface RoadmapState {
  roadmapTitle: string;
  plainEnglishOverview: string;
  milestones: MilestoneItem[];
  generatedAt: string;
}

export interface SkillGapItem {
  skill: string;
  currentLevel: string;
  targetLevel: string;
  priority: string;
  whyNeeded: string;
  practiceExercise: string;
}

export interface DailyPlanItem {
  dayLabel: string;
  focusTopic: string;
  durationMinutes: number;
  task: string;
  outputCheck: string;
  completed?: boolean;
}

export interface LearningPlanState {
  gapSummary: string;
  skillGaps: SkillGapItem[];
  dailyPlan: DailyPlanItem[];
  researchSummary: string;
  researchSources: Array<{ title: string; url: string }>;
  generatedAt: string;
}

export type ProjectStatus = "Idea" | "Building" | "Shipped";

export interface ProjectIdea {
  id: string;
  tier: string;
  title: string;
  problemStatement: string;
  whyMatchedToYou: string;
  techStack: string[];
  estimatedDays: number;
  githubRepoSlug: string;
  buildSteps: string[];
  readmeTemplate: string;
  status: ProjectStatus;
  repoUrl?: string;
}

export interface GitHubUserSummary {
  login: string;
  name: string;
  bio: string;
  publicRepos: number;
  followers: number;
  avatarUrl: string;
  htmlUrl: string;
}

export interface GitHubRepoSummary {
  id: number;
  name: string;
  description: string;
  language: string;
  stars: number;
  url: string;
  updatedAt: string;
}

export type OpportunityCategory = "Hackathon" | "Ideathon" | "Scholarship" | "Fellowship";

export interface OpportunityItem {
  id: string;
  title: string;
  category: OpportunityCategory;
  organizer: string;
  deadlineIso: string;
  locationOrFormat: string;
  reward: string;
  whyFit: string;
  prepTip: string;
  url: string;
  saved: boolean;
  reminderEnabled: boolean;
  applied: boolean;
}

export interface JobMatchItem {
  id: string;
  roleTitle: string;
  companyType: string;
  matchLevel: string;
  whyYouMatch: string;
  missingBeforeApplying: string;
  tailoredPitch: string;
  recommendedProjectToHighlight: string;
}

export interface JobAgentChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

export interface ApplicationKit {
  headline: string;
  resumeBullets: string[];
  outreachMessage: string;
  recruiterScreeningTip: string;
}

export interface WeeklyPlanTask {
  id: string;
  day: string;
  task: string;
  outcome: string;
  minutes: number;
  linkedBlock: CareerBlockId;
  completed: boolean;
}

export interface BrainPlanState {
  companionMessage: string;
  currentStageTitle: string;
  nextStageUnlockCondition: string;
  rightNowAction: {
    title: string;
    reason: string;
    estimatedMinutes: number;
    targetBlock: CareerBlockId;
  };
  proactiveNudges: Array<{
    kind: string;
    message: string;
    targetBlock: CareerBlockId;
  }>;
  weeklyPlan: WeeklyPlanTask[];
  generatedAt: string;
}

export interface GitHubCritique {
  overallVerdict: string;
  topRepoToPin: string;
  improvements: string[];
  generatedAt: string;
}

export interface CareerOSState {
  profile: StudentProfile;
  targetTrack: string;
  discoveryAnswers: DiscoveryAnswers;
  discoveryResult: DiscoveryResult | null;
  skills: StudentSkill[];
  roadmap: RoadmapState;
  learningPlan: LearningPlanState;
  projects: ProjectIdea[];
  githubData: {
    profile: GitHubUserSummary;
    repos: GitHubRepoSummary[];
  } | null;
  githubCritique: GitHubCritique | null;
  opportunities: OpportunityItem[];
  jobAgent: {
    readinessSummary: string;
    readinessStageLabel: string;
    matches: JobMatchItem[];
    chatHistory: JobAgentChatMessage[];
    applicationKit: ApplicationKit | null;
  };
  brainPlan: BrainPlanState;
  companionChat: JobAgentChatMessage[];
}
