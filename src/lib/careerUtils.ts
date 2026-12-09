import { CareerBlockId, JobAgentChatMessage, MilestoneItem } from "../types/career";

const VALID_ROADMAP_BLOCKS: CareerBlockId[] = [
  "discover",
  "learn",
  "projects",
  "opportunities",
  "job-agent",
];

export function normalizeRoadmapMilestones(
  milestones: Array<Omit<MilestoneItem, "completed">>
): MilestoneItem[] {
  return milestones.map((m) => ({
    ...m,
    linkedBlock: VALID_ROADMAP_BLOCKS.includes(m.linkedBlock as CareerBlockId)
      ? (m.linkedBlock as CareerBlockId)
      : "learn",
    completed: false,
  }));
}

export function createChatMessage(
  prefix: string,
  role: "user" | "assistant",
  content: string
): JobAgentChatMessage {
  return {
    id: `${prefix}-${Date.now()}`,
    role,
    content,
    createdAt: new Date().toISOString(),
  };
}
