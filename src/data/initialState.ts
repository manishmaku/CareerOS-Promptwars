import { CareerOSState } from "../types/career";

const AVATAR_IMAGE = "/src/assets/images/student_avatar_portrait_1796202464038.jpg";

function futureIso(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().slice(0, 10);
}

export const ZERO_CLARITY_STARTER_STATE: CareerOSState = {
  profile: {
    name: "Rohan Kulkarni",
    year: "1st Year B.Tech CSE",
    major: "Computer Science & Engineering",
    location: "Pune / Remote",
    weeklyHours: 8,
    confusionLevel: "Completely Lost",
    githubUsername: "",
    bioNote:
      "Completed Intermediate (12th), now in 1st Year B.Tech CSE. I know basic coding, follow Google/AI product launches and UI updates, and enjoy photography & videography—but have no idea where to start my career.",
    avatarUrl: AVATAR_IMAGE,
  },
  targetTrack: "Undecided Explorer",
  discoveryAnswers: {
    favoriteSubjects: "Computer Science & Tech, Visual Arts & Design",
    naturalStrength: "Spotting UI changes and new product updates early",
    enjoyedActivities: "Photography, videography, and tracking AI & Google product launches",
    problemStyle: "Study real product UIs and test new tools hands-on",
    workEnvironment: "Mixing solo creative work with a small tech team",
    mathCodingComfort: "Basic C, Python & HTML — unsure what to build yet",
    proudOutput: "A clean product UI, AI media tool, or visual app",
    currentStage: "1st Year B.Tech CSE (Completed 12th, Unsure Where to Start)",
    weeklyTimeBudget: "6–10 hrs/week",
    dreamImpact: "Combining tech, UI design, and visual storytelling in real products",
  },
  discoveryResult: null,
  skills: [
    { name: "Basic Coding (C / Python / HTML)", level: "Beginner" },
    { name: "Photography & Videography", level: "Confident" },
    { name: "Tech & AI Product Trends", level: "Intermediate" },
    { name: "Real Projects & GitHub", level: "None" },
  ],
  roadmap: {
    roadmapTitle: "1st Year B.Tech CSE — From Zero Direction to First Career Path",
    plainEnglishOverview:
      "Built for a 1st-year CSE student with basic coding, tech curiosity, and visual hobbies—turning confusion into one clear path in 30 days (or pivoting cleanly between UI Engineering, Product Design, or AI Media).",
    generatedAt: new Date().toISOString(),
    milestones: [
      {
        id: "z-1",
        phase: "Clarity & Direction",
        stepNumber: 1,
        title: "Match your coding, UI & media interests to 3 real paths",
        simpleExplanation:
          "See how your basic coding, tech-launch interest, and photography fit roles like Product Engineering, UI/UX Tech, or AI Media.",
        concreteAction: "Submit the 10 quick questions in Discover to compare 3 fitting paths.",
        deliverable: "3 clear B.Tech career options matched to you",
        estimatedHours: 1,
        linkedBlock: "discover",
        completed: false,
      },
      {
        id: "z-2",
        phase: "Clarity & Direction",
        stepNumber: 2,
        title: "Try one 2-hour no-pressure test project",
        simpleExplanation:
          "Reading job blogs feels confusing. Trying one tiny 2-hour build shows if you actually enjoy it.",
        concreteAction: "Pick your top path in Discover and finish its 2-hour test drive.",
        deliverable: "One 30-day direction chosen",
        estimatedHours: 2,
        linkedBlock: "discover",
        completed: false,
      },
      {
        id: "z-3",
        phase: "Core Foundations",
        stepNumber: 3,
        title: "Turn basic syntax into 1 practical skill plan",
        simpleExplanation:
          "Stop jumping between random C/Python tutorials—learn only the 3 skills needed this month.",
        concreteAction: "Open Learn & Build to generate your 5-day starter plan and free courses.",
        deliverable: "5-day focused skill routine",
        estimatedHours: 6,
        linkedBlock: "learn",
        completed: false,
      },
      {
        id: "z-4",
        phase: "Proof of Work",
        stepNumber: 4,
        title: "Build a starter project combining tech + visual hobby",
        simpleExplanation:
          "A small web gallery, AI photo organizer, or UI teardown site proves you can build—not just study.",
        concreteAction: "Generate beginner CSE project ideas in Learn & Build -> Projects.",
        deliverable: "1 live starter project on GitHub",
        estimatedHours: 8,
        linkedBlock: "projects",
        completed: false,
      },
      {
        id: "z-5",
        phase: "Market Readiness",
        stepNumber: 5,
        title: "Join one 1st-year ideathon or beginner fellowship",
        simpleExplanation:
          "First-year ideathons reward fresh UI/product ideas even before you know advanced coding.",
        concreteAction: "Turn on a deadline reminder for a beginner contest in Opportunities.",
        deliverable: "First competition or fellowship entry submitted",
        estimatedHours: 5,
        linkedBlock: "opportunities",
        completed: false,
      },
    ],
  },
  learningPlan: {
    gapSummary:
      "First run Discover to connect your basic coding + UI/media curiosity to a path—then get your monthly skill plan here.",
    generatedAt: new Date().toISOString(),
    skillGaps: [],
    dailyPlan: [],
    researchSummary:
      "Once you pick a direction, CareerOS curates beginner-friendly courses and official guides here.",
    researchSources: [],
  },
  projects: [],
  githubData: null,
  githubCritique: null,
  opportunities: [
    {
      id: "z-opp-1",
      title: "First-Year Engineering & Product Ideathon",
      category: "Ideathon",
      organizer: "Collegiate Founders Guild",
      deadlineIso: futureIso(9),
      locationOrFormat: "Online · 1st-Year Friendly · UI/Concept Pitch",
      reward: "$1,000 Starter Grant + Mentorship",
      whyFit: "Ideal for 1st-year B.Tech students who follow UI & AI product launches.",
      prepTip: "Pick one Google or AI UI friction you noticed and pitch a 4-slide improvement.",
      url: "https://devpost.com/hackathons",
      saved: true,
      reminderEnabled: true,
      applied: false,
    },
    {
      id: "z-opp-2",
      title: "Campus Open-Source & Product Design Fellowship",
      category: "Fellowship",
      organizer: "Student Developer Network",
      deadlineIso: futureIso(14),
      locationOrFormat: "Remote Workshop + 4-Week Starter Cohort",
      reward: "Verified Mentorship + First GitHub PR Badge",
      whyFit: "Great bridge from basic C/Python/HTML to real open-source teamwork.",
      prepTip: "Show 1 small UI improvement or documentation fix on GitHub.",
      url: "https://github.com/explore",
      saved: false,
      reminderEnabled: false,
      applied: false,
    },
    {
      id: "z-opp-3",
      title: "Freshman CSE & Creative Tech Scholarship",
      category: "Scholarship",
      organizer: "Open Education Trust",
      deadlineIso: futureIso(18),
      locationOrFormat: "Online · 1st Year B.Tech Eligible",
      reward: "Course Grant + Laptop Stipend",
      whyFit: "Values curiosity across tech and creative media over heavy prior experience.",
      prepTip: "Explain how your photography eye helps you design clearer software.",
      url: "https://buildyourfuture.withgoogle.com/scholarships",
      saved: false,
      reminderEnabled: false,
      applied: false,
    },
  ],
  jobAgent: {
    readinessSummary:
      "Stage 0 (1st Year B.Tech CSE): You know basic coding and follow tech launches, which is a strong head start. Run Discover first—then I'll match beginner fellowships and summer projects.",
    readinessStageLabel: "Stage 0 · 1st Year CSE Explorer",
    matches: [],
    chatHistory: [
      {
        id: "z-chat-1",
        role: "assistant",
        content:
          "Welcome Rohan! Knowing basic coding plus following Google/AI launches and photography gives you a great edge. Start in Discover (10 quick questions) to see which CSE careers blend tech with your visual eye.",
        createdAt: new Date().toISOString(),
      },
    ],
    applicationKit: null,
  },
  brainPlan: {
    companionMessage:
      "Being in 1st Year B.Tech CSE with no clear direction is normal. Your hobby in photography/videography plus tracking Google & AI UI updates is actually a huge clue—let's turn it into a clear path.",
    currentStageTitle: "Stage 0 of 5 · 1st Year CSE (Zero Clarity)",
    nextStageUnlockCondition:
      "Answer the 10 quick questions in Discover to pick your 30-day direction.",
    rightNowAction: {
      title: "Answer 10 Quick Questions to Match Your Tech + Visual Interests",
      reason:
        "Connects your basic coding, tech-launch curiosity, and photography hobby into 3 clear CSE paths.",
      estimatedMinutes: 3,
      targetBlock: "discover",
    },
    proactiveNudges: [
      {
        kind: "Start Here",
        message: "Run Discover to see how UI engineering, AI products, or creative tech fit you.",
        targetBlock: "discover",
      },
      {
        kind: "Early Win",
        message: "First-Year Product Ideathon closes in 9 days—great fit for UI & product enthusiasts.",
        targetBlock: "opportunities",
      },
    ],
    weeklyPlan: [
      {
        id: "z-wp-1",
        day: "Day 1",
        task: "Answer 10 quick questions in Discover",
        outcome: "3 CSE paths tailored to coding + UI/media",
        minutes: 10,
        linkedBlock: "discover",
        completed: false,
      },
      {
        id: "z-wp-2",
        day: "Day 3",
        task: "Finish the 2-hour test drive for your top path",
        outcome: "Know if the daily work actually excites you",
        minutes: 90,
        linkedBlock: "discover",
        completed: false,
      },
      {
        id: "z-wp-3",
        day: "Day 5",
        task: "Review your monthly skills & start Day 1 practice",
        outcome: "Clear weekly rhythm beyond class lectures",
        minutes: 45,
        linkedBlock: "learn",
        completed: false,
      },
    ],
    generatedAt: new Date().toISOString(),
  },
  companionChat: [
    {
      id: "z-comp-1",
      role: "assistant",
      content:
        "Hi Rohan! Starting 1st Year B.Tech CSE without a fixed goal is totally fine. Ask me how your basic coding, photography/videography, and interest in Google/AI launches can turn into a real career path.",
      createdAt: new Date().toISOString(),
    },
  ],
};
