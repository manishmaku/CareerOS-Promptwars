import { Type } from "../gemini.ts";

export const DISCOVER_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    summary: { type: Type.STRING },
    clarityInsight: { type: Type.STRING },
    discoveredTraits: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          trait: { type: Type.STRING },
          evidence: { type: Type.STRING },
        },
        required: ["trait", "evidence"],
      },
    },
    recommendedTracks: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          title: { type: Type.STRING },
          fitReason: { type: Type.STRING },
          dayInTheLife: { type: Type.STRING },
          coreSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
          entryRoles: { type: Type.ARRAY, items: { type: Type.STRING } },
          twoHourTestDrive: { type: Type.STRING },
        },
        required: [
          "id",
          "title",
          "fitReason",
          "dayInTheLife",
          "coreSkills",
          "entryRoles",
          "twoHourTestDrive",
        ],
      },
    },
  },
  required: ["summary", "clarityInsight", "discoveredTraits", "recommendedTracks"],
};

export const ROADMAP_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    roadmapTitle: { type: Type.STRING },
    plainEnglishOverview: { type: Type.STRING },
    milestones: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          phase: { type: Type.STRING },
          stepNumber: { type: Type.INTEGER },
          title: { type: Type.STRING },
          simpleExplanation: { type: Type.STRING },
          concreteAction: { type: Type.STRING },
          deliverable: { type: Type.STRING },
          estimatedHours: { type: Type.INTEGER },
          linkedBlock: { type: Type.STRING },
        },
        required: [
          "id",
          "phase",
          "stepNumber",
          "title",
          "simpleExplanation",
          "concreteAction",
          "deliverable",
          "estimatedHours",
          "linkedBlock",
        ],
      },
    },
  },
  required: ["roadmapTitle", "plainEnglishOverview", "milestones"],
};

export const LEARNING_PLAN_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    gapSummary: { type: Type.STRING },
    recommendedCoursesSummary: { type: Type.STRING },
    skillGaps: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          skill: { type: Type.STRING },
          currentLevel: { type: Type.STRING },
          targetLevel: { type: Type.STRING },
          priority: { type: Type.STRING },
          whyNeeded: { type: Type.STRING },
          practiceExercise: { type: Type.STRING },
        },
        required: [
          "skill",
          "currentLevel",
          "targetLevel",
          "priority",
          "whyNeeded",
          "practiceExercise",
        ],
      },
    },
    dailyPlan: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          dayLabel: { type: Type.STRING },
          focusTopic: { type: Type.STRING },
          durationMinutes: { type: Type.INTEGER },
          task: { type: Type.STRING },
          outputCheck: { type: Type.STRING },
        },
        required: ["dayLabel", "focusTopic", "durationMinutes", "task", "outputCheck"],
      },
    },
  },
  required: ["gapSummary", "recommendedCoursesSummary", "skillGaps", "dailyPlan"],
};

export const PROJECTS_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    projects: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          tier: { type: Type.STRING },
          title: { type: Type.STRING },
          problemStatement: { type: Type.STRING },
          whyMatchedToYou: { type: Type.STRING },
          techStack: { type: Type.ARRAY, items: { type: Type.STRING } },
          estimatedDays: { type: Type.INTEGER },
          githubRepoSlug: { type: Type.STRING },
          buildSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
          readmeTemplate: { type: Type.STRING },
        },
        required: [
          "id",
          "tier",
          "title",
          "problemStatement",
          "whyMatchedToYou",
          "techStack",
          "estimatedDays",
          "githubRepoSlug",
          "buildSteps",
          "readmeTemplate",
        ],
      },
    },
  },
  required: ["projects"],
};

export const GITHUB_CRITIQUE_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    overallVerdict: { type: Type.STRING },
    topRepoToPin: { type: Type.STRING },
    improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: ["overallVerdict", "topRepoToPin", "improvements"],
};

export const OPPORTUNITIES_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    opportunities: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          title: { type: Type.STRING },
          category: { type: Type.STRING },
          organizer: { type: Type.STRING },
          deadlineIso: { type: Type.STRING },
          locationOrFormat: { type: Type.STRING },
          reward: { type: Type.STRING },
          whyFit: { type: Type.STRING },
          prepTip: { type: Type.STRING },
          url: { type: Type.STRING },
        },
        required: [
          "id",
          "title",
          "category",
          "organizer",
          "deadlineIso",
          "locationOrFormat",
          "reward",
          "whyFit",
          "prepTip",
          "url",
        ],
      },
    },
  },
  required: ["opportunities"],
};

export const JOB_MATCHES_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    readinessSummary: { type: Type.STRING },
    readinessStageLabel: { type: Type.STRING },
    matches: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          roleTitle: { type: Type.STRING },
          companyType: { type: Type.STRING },
          matchLevel: { type: Type.STRING },
          whyYouMatch: { type: Type.STRING },
          missingBeforeApplying: { type: Type.STRING },
          tailoredPitch: { type: Type.STRING },
          recommendedProjectToHighlight: { type: Type.STRING },
        },
        required: [
          "id",
          "roleTitle",
          "companyType",
          "matchLevel",
          "whyYouMatch",
          "missingBeforeApplying",
          "tailoredPitch",
          "recommendedProjectToHighlight",
        ],
      },
    },
  },
  required: ["readinessSummary", "readinessStageLabel", "matches"],
};

export const APPLICATION_KIT_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    headline: { type: Type.STRING },
    resumeBullets: { type: Type.ARRAY, items: { type: Type.STRING } },
    outreachMessage: { type: Type.STRING },
    recruiterScreeningTip: { type: Type.STRING },
  },
  required: ["headline", "resumeBullets", "outreachMessage", "recruiterScreeningTip"],
};

export const BRAIN_PLAN_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    companionMessage: { type: Type.STRING },
    currentStageTitle: { type: Type.STRING },
    nextStageUnlockCondition: { type: Type.STRING },
    rightNowAction: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        reason: { type: Type.STRING },
        estimatedMinutes: { type: Type.INTEGER },
        targetBlock: { type: Type.STRING },
      },
      required: ["title", "reason", "estimatedMinutes", "targetBlock"],
    },
    proactiveNudges: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          kind: { type: Type.STRING },
          message: { type: Type.STRING },
          targetBlock: { type: Type.STRING },
        },
        required: ["kind", "message", "targetBlock"],
      },
    },
    weeklyPlan: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          day: { type: Type.STRING },
          task: { type: Type.STRING },
          outcome: { type: Type.STRING },
          minutes: { type: Type.INTEGER },
          linkedBlock: { type: Type.STRING },
        },
        required: ["id", "day", "task", "outcome", "minutes", "linkedBlock"],
      },
    },
  },
  required: [
    "companionMessage",
    "currentStageTitle",
    "nextStageUnlockCondition",
    "rightNowAction",
    "proactiveNudges",
    "weeklyPlan",
  ],
};
