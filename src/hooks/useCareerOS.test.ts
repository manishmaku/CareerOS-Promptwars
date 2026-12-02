import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ZERO_CLARITY_STARTER_STATE } from "../data/initialState";
import { useCareerOS } from "./useCareerOS";

describe("useCareerOS hook", () => {
  it("initializes with Rohan Kulkarni starter state in a clean Incognito environment", () => {
    const { result } = renderHook(() => useCareerOS());

    expect(result.current.state.profile.name).toBe("Rohan Kulkarni");
    expect(result.current.state.profile.year).toBe("1st Year B.Tech CSE");
    expect(result.current.state.targetTrack).toBe("Undecided Explorer");
    expect(result.current.metrics.journeyStage).toBe(0);
    expect(result.current.metrics.totalMilestones).toBeGreaterThan(0);
  });

  it("recovers safely when localStorage contains corrupted JSON", () => {
    localStorage.setItem("careeros_student_memory_v3", "{corrupted_json");
    const { result } = renderHook(() => useCareerOS());

    expect(result.current.state.profile.name).toBe(ZERO_CLARITY_STARTER_STATE.profile.name);
  });

  it("updates profile, target track, and persists state to localStorage", () => {
    const { result } = renderHook(() => useCareerOS());

    act(() => {
      result.current.updateProfile({ weeklyHours: 12, githubUsername: "rohan-cse" });
      result.current.setTargetTrack("Front-End UI Developer");
    });

    expect(result.current.state.profile.weeklyHours).toBe(12);
    expect(result.current.state.profile.githubUsername).toBe("rohan-cse");
    expect(result.current.state.targetTrack).toBe("Front-End UI Developer");
    expect(result.current.state.profile.confusionLevel).toBe("Focused on Track");
    expect(result.current.metrics.journeyStage).toBeGreaterThanOrEqual(1);

    const stored = JSON.parse(localStorage.getItem("careeros_student_memory_v3") || "{}");
    expect(stored.targetTrack).toBe("Front-End UI Developer");
  });

  it("advances journeyStage accurately across milestones, projects, opportunities, and readiness", () => {
    const { result } = renderHook(() => useCareerOS());

    act(() => {
      result.current.setTargetTrack("Product Designer");
      for (const m of result.current.state.roadmap.milestones) {
        result.current.toggleMilestone(m.id);
      }
      result.current.replaceProjects([
        {
          id: "p1",
          tier: "Starter",
          title: "Photo UI Gallery",
          problemStatement: "Organize student shots cleanly",
          whyMatchedToYou: "Combines photography with CSS grid",
          techStack: ["React", "Tailwind"],
          estimatedDays: 5,
          githubRepoSlug: "photo-ui-gallery",
          buildSteps: ["Build grid", "Deploy"],
          readmeTemplate: "# Photo UI Gallery",
          status: "Idea",
        },
      ]);
      result.current.updateProjectStatus("p1", "Shipped");
      result.current.toggleOpportunityFlag(result.current.state.opportunities[0].id, "applied");
      result.current.updateJobAgent({
        applicationKit: {
          headline: "1st Year CSE | UI & Visual Tech Builder",
          resumeBullets: ["Built Photo UI Gallery"],
          outreachMessage: "Hi, I would love feedback on my UI project.",
          recruiterScreeningTip: "Share your live link first.",
        },
      });
    });

    expect(result.current.metrics.shippedProjects).toBe(1);
    expect(result.current.metrics.appliedCount).toBe(1);
    expect(result.current.metrics.journeyStage).toBe(5);
  });

  it("merges opportunities without duplicating existing titles and resets cleanly", () => {
    const { result } = renderHook(() => useCareerOS());
    const initialCount = result.current.state.opportunities.length;
    const existingTitle = result.current.state.opportunities[0].title;

    act(() => {
      result.current.mergeOpportunities([
        {
          ...result.current.state.opportunities[0],
          id: "dup-id",
          title: existingTitle.toLowerCase(),
        },
        {
          id: "new-opp",
          title: "Gemini Student Buildathon",
          category: "Hackathon",
          organizer: "Google Developers",
          deadlineIso: "2026-12-28",
          locationOrFormat: "Online",
          reward: "Mentorship",
          whyFit: "Great for 1st-year AI builders",
          prepTip: "Demo a live workflow",
          url: "https://devpost.com",
          saved: false,
          reminderEnabled: false,
          applied: false,
        },
      ]);
    });

    expect(result.current.state.opportunities.length).toBe(initialCount + 1);

    act(() => {
      result.current.clearAllData();
    });

    expect(result.current.state.profile.name).toBe("Rohan Kulkarni");
    expect(result.current.state.targetTrack).toBe("Undecided Explorer");
    expect(result.current.state.opportunities.length).toBe(initialCount);
  });
});
