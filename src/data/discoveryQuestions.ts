import { DiscoveryAnswers } from "../types/career";

export const QUICK_DISCOVERY_QUESTIONS: Array<{
  key: keyof DiscoveryAnswers;
  label: string;
  options: string[];
}> = [
  {
    key: "favoriteSubjects",
    label: "1. Favourite subjects in school or college",
    options: [
      "Mathematics & Logic",
      "Computer Science & Tech",
      "Visual Arts & Design",
      "Science & Experiments",
      "Business & Economics",
      "Writing & Languages",
    ],
  },
  {
    key: "naturalStrength",
    label: "2. What people praise you for naturally",
    options: [
      "Solving tricky puzzles",
      "Explaining things clearly",
      "Organizing people & events",
      "Creative visual design",
      "Building & fixing tools",
      "Spotting patterns in numbers",
    ],
  },
  {
    key: "enjoyedActivities",
    label: "3. Weekend activity where time flies",
    options: [
      "Sketching layouts or posters",
      "Tinkering with apps or code",
      "Organizing club or group plans",
      "Researching how things work",
      "Analyzing stats or strategy games",
    ],
  },
  {
    key: "problemStyle",
    label: "4. How you tackle a messy problem",
    options: [
      "Draw it out visually first",
      "Break into step-by-step logic",
      "Talk to people to understand it",
      "Look at data & examples",
    ],
  },
  {
    key: "workEnvironment",
    label: "5. Preferred daily work style",
    options: [
      "Solo deep focus on screen",
      "Collaborating with a small creative team",
      "Mixing solo focus and teamwork",
      "Leading projects & talking to users",
    ],
  },
  {
    key: "mathCodingComfort",
    label: "6. Current comfort with coding or math",
    options: [
      "Zero coding yet — total beginner",
      "Basic HTML/Python or spreadsheets",
      "Comfortable building small projects",
      "Love math & algorithms",
    ],
  },
  {
    key: "proudOutput",
    label: "7. What you would feel proudest creating",
    options: [
      "A helpful web or mobile app",
      "A clean product design or brand",
      "A clear data insight or chart",
      "A student business or community project",
    ],
  },
  {
    key: "currentStage",
    label: "8. Your current academic stage",
    options: [
      "Just finished Class 10 / Choosing stream",
      "Class 11–12 / Pre-college",
      "1st Year B.Tech CSE (Completed 12th, Unsure Where to Start)",
      "1st–2nd Year College (Unsure of Career)",
      "3rd–4th Year / Career Ready",
    ],
  },
  {
    key: "weeklyTimeBudget",
    label: "9. Realistic weekly time you can commit",
    options: ["4–6 hrs/week", "6–10 hrs/week", "10–15 hrs/week", "15+ hrs/week"],
  },
];
