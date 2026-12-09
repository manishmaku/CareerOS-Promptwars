import { CareerBlockId } from "../types/career";

export const DESTINATION_LABELS: Record<CareerBlockId, string> = {
  home: "My Home",
  journey: "My Home",
  brain: "My Home",
  discover: "Discover",
  roadmap: "Roadmap",
  learn: "Learn & Build",
  projects: "Learn & Build",
  opportunities: "Opportunities",
  "job-agent": "Career Agent",
};

export const JOURNEY_STAGES: Array<{
  stage: number;
  shortTitle: string;
  start: string;
  result: string;
  block: CareerBlockId;
  action: string;
}> = [
  {
    stage: 0,
    shortTitle: "Start Fresh",
    start: "No idea which stream or job fits.",
    result: "Your hours and comfort saved.",
    block: "discover",
    action: "Answer 10 Questions",
  },
  {
    stage: 1,
    shortTitle: "Find Fit",
    start: "Confused by too many options.",
    result: "3 fitting paths + 1 chosen track.",
    block: "discover",
    action: "Open Discover",
  },
  {
    stage: 2,
    shortTitle: "Learn Basics",
    start: "Courses scattered across sites.",
    result: "Daily plan + monthly skills ready.",
    block: "learn",
    action: "Open Learn & Build",
  },
  {
    stage: 3,
    shortTitle: "Build Proof",
    start: "Nothing to show on GitHub yet.",
    result: "1–2 real projects completed.",
    block: "projects",
    action: "Open Projects",
  },
  {
    stage: 4,
    shortTitle: "Join Events",
    start: "Missing hackathon & aid dates.",
    result: "Contests & scholarships tracked.",
    block: "opportunities",
    action: "Open Opportunities",
  },
  {
    stage: 5,
    shortTitle: "Career Ready",
    start: "Unsure how to present your work.",
    result: "Portfolio, pitch & readiness set.",
    block: "job-agent",
    action: "Open Career Agent",
  },
];
