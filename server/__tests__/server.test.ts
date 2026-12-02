// @vitest-environment node
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ZERO_CLARITY_STARTER_STATE } from "../../src/data/initialState";

const mockGenerateContent = vi.fn();

vi.mock("@google/genai", () => {
  class MockGoogleGenAI {
    models = {
      generateContent: mockGenerateContent,
    };
  }
  return {
    GoogleGenAI: MockGoogleGenAI,
    ThinkingLevel: { MINIMAL: "MINIMAL", LOW: "LOW" },
    Type: {
      OBJECT: "OBJECT",
      ARRAY: "ARRAY",
      STRING: "STRING",
      INTEGER: "INTEGER",
    },
  };
});

import { app } from "../../server";
import { extractApiErrorInfo, parseJsonSafe, withRetry } from "../gemini";

describe("server/gemini helpers", () => {
  beforeEach(() => {
    process.env.GEMINI_API_KEY = "test-key-123";
    mockGenerateContent.mockReset();
  });

  it("extracts readable status codes and messages for common API failures", () => {
    expect(extractApiErrorInfo(new Error("GEMINI_API_KEY is missing")).status).toBe(503);
    expect(extractApiErrorInfo(new Error("PERMISSION_DENIED API_KEY_INVALID")).status).toBe(403);
    expect(
      extractApiErrorInfo(new Error('429 {"error":{"code":429,"message":"RESOURCE_EXHAUSTED"}}'))
        .status
    ).toBe(429);
    expect(extractApiErrorInfo(new Error("503 UNAVAILABLE high demand")).status).toBe(503);
    expect(extractApiErrorInfo(new Error("Unknown failure")).status).toBe(500);
  });

  it("parses plain and fenced JSON cleanly and throws on invalid JSON", () => {
    expect(parseJsonSafe<{ a: number }>('{"a":1}', "test")).toEqual({ a: 1 });
    expect(parseJsonSafe<{ ok: boolean }>("```json\n{\"ok\":true}\n```", "test")).toEqual({
      ok: true,
    });
    expect(() => parseJsonSafe(undefined, "test")).toThrow(/Empty response/);
    expect(() => parseJsonSafe("{bad", "test")).toThrow(/Could not parse/);
  });

  it("retries transient 503 errors and falls back to MODEL_FALLBACK on final attempt", async () => {
    const seenModels: string[] = [];
    const result = await withRetry(async (model) => {
      seenModels.push(model);
      if (seenModels.length < 3) {
        throw new Error("503 UNAVAILABLE");
      }
      return "recovered";
    }, 3);

    expect(result).toBe("recovered");
    expect(seenModels).toEqual([
      "gemini-4-hydrogen",
      "gemini-4-hydrogen",
      "gemini-3.1-flash-lite",
    ]);
  });
});

describe("Express API routes", () => {
  beforeEach(() => {
    process.env.GEMINI_API_KEY = "test-key-123";
    mockGenerateContent.mockReset();
  });

  it("GET /api/health returns healthy status", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true, service: "CareerOS" });
  });

  it("POST /api/career/discover returns structured 3-path discovery results", async () => {
    mockGenerateContent.mockResolvedValueOnce({
      text: JSON.stringify({
        summary: "Tech + visual creative fit",
        clarityInsight: "Start with one 30-day build",
        discoveredTraits: [{ trait: "Visual Eye", evidence: "Photography & UI tracking" }],
        recommendedTracks: [
          {
            id: "ui-dev",
            title: "Front-End UI Developer",
            fitReason: "Blends coding and visuals",
            dayInTheLife: "Design and build interactive screens",
            coreSkills: ["HTML", "CSS", "React"],
            entryRoles: ["UI Intern"],
            twoHourTestDrive: "Redesign one app card",
          },
        ],
      }),
    });

    const res = await request(app).post("/api/career/discover").send({
      profile: ZERO_CLARITY_STARTER_STATE.profile,
      answers: ZERO_CLARITY_STARTER_STATE.discoveryAnswers,
    });

    expect(res.status).toBe(200);
    expect(res.body.recommendedTracks).toHaveLength(1);
    expect(res.body.recommendedTracks[0].title).toBe("Front-End UI Developer");
  });

  it("POST /api/career/learning-plan still succeeds if Google Search grounding hits quota", async () => {
    mockGenerateContent
      .mockResolvedValueOnce({
        text: JSON.stringify({
          gapSummary: "Focus on CSS layout & JavaScript DOM",
          recommendedCoursesSummary: "Use MDN Web Docs and freeCodeCamp.",
          skillGaps: [
            {
              skill: "Responsive CSS",
              currentLevel: "Beginner",
              targetLevel: "Intermediate",
              priority: "High",
              whyNeeded: "Essential for clean UIs",
              practiceExercise: "Build a 3-card gallery",
            },
          ],
          dailyPlan: [
            {
              dayLabel: "Day 1",
              focusTopic: "Flexbox & Grid",
              durationMinutes: 45,
              task: "Build photo grid",
              outputCheck: "Responsive on mobile",
            },
          ],
        }),
      })
      .mockRejectedValueOnce(new Error("400 Bad Request"));

    const res = await request(app).post("/api/career/learning-plan").send({
      profile: ZERO_CLARITY_STARTER_STATE.profile,
      targetTrack: "Front-End UI Developer",
      currentSkills: ZERO_CLARITY_STARTER_STATE.skills,
    });

    expect(res.status).toBe(200);
    expect(res.body.skillGaps).toHaveLength(1);
    expect(res.body.researchSummary).toContain("MDN");
  });

  it("GET /api/github/:username validates input and filters forks cleanly", async () => {
    const badRes = await request(app).get("/api/github/invalid%20user!");
    expect(badRes.status).toBe(400);

    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          login: "rohan-cse",
          name: "Rohan Kulkarni",
          bio: "1st Year CSE",
          public_repos: 2,
          followers: 5,
          avatar_url: "https://example.com/avatar.png",
          html_url: "https://github.com/rohan-cse",
        }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => [
          {
            id: 1,
            name: "photo-grid",
            description: "Visual portfolio",
            language: "TypeScript",
            stargazers_count: 4,
            html_url: "https://github.com/rohan-cse/photo-grid",
            updated_at: "2026-12-01T00:00:00Z",
            fork: false,
          },
          {
            id: 2,
            name: "forked-demo",
            description: null,
            language: null,
            stargazers_count: 0,
            html_url: "https://github.com/rohan-cse/forked-demo",
            updated_at: "2026-12-01T00:00:00Z",
            fork: true,
          },
        ],
      } as Response);

    const okRes = await request(app).get("/api/github/rohan-cse");
    expect(okRes.status).toBe(200);
    expect(okRes.body.repos).toHaveLength(1);
    expect(okRes.body.repos[0].name).toBe("photo-grid");
  });

  it("POST /api/career/opportunities normalizes past dates to upcoming ISO dates", async () => {
    mockGenerateContent
      .mockResolvedValueOnce({ text: "not-json", candidates: [] })
      .mockResolvedValueOnce({
        text: JSON.stringify({
          opportunities: [
            {
              id: "o1",
              title: "Campus Designathon",
              category: "Ideathon",
              organizer: "Tech Club",
              deadlineIso: "2020-01-01",
              locationOrFormat: "Online",
              reward: "Mentorship",
              whyFit: "Great for 1st-year UI learners",
              prepTip: "Show a crisp 3-screen prototype",
              url: "invalid-url",
            },
          ],
        }),
      });

    const res = await request(app).post("/api/career/opportunities").send({
      profile: ZERO_CLARITY_STARTER_STATE.profile,
      targetTrack: "Front-End UI Developer",
    });

    expect(res.status).toBe(200);
    expect(res.body.opportunities).toHaveLength(1);
    expect(res.body.opportunities[0].url).toBe("https://devpost.com/hackathons");
    expect(new Date(res.body.opportunities[0].deadlineIso).getTime()).toBeGreaterThan(Date.now());
  });

  it("POST /api/career/job-agent, brain-plan, and companion-chat respond cleanly", async () => {
    mockGenerateContent
      .mockResolvedValueOnce({
        text: JSON.stringify({
          readinessSummary: "Finish 1 project first",
          readinessStageLabel: "Stage 0 Explorer",
          matches: [],
        }),
      })
      .mockResolvedValueOnce({
        text: JSON.stringify({
          headline: "1st Year CSE | UI & Creative Tech Student",
          resumeBullets: ["Built a responsive photography grid"],
          outreachMessage: "Hi, I'd love feedback on my beginner UI project.",
          recruiterScreeningTip: "Include a live demo link.",
        }),
      })
      .mockResolvedValueOnce({ text: "Focus on your first 2-hour test drive today." })
      .mockResolvedValueOnce({
        text: JSON.stringify({
          companionMessage: "Start with Discover",
          currentStageTitle: "Stage 0",
          nextStageUnlockCondition: "Complete 10 questions",
          rightNowAction: {
            title: "Run Discover",
            reason: "Find 3 fitting paths",
            estimatedMinutes: 3,
            targetBlock: "discover",
          },
          proactiveNudges: [],
          weeklyPlan: [],
        }),
      })
      .mockResolvedValueOnce({ text: "Open Discover first to pick your 30-day direction." });

    const matchRes = await request(app)
      .post("/api/career/job-agent")
      .send({ mode: "match-roles", stateSnapshot: ZERO_CLARITY_STARTER_STATE });
    expect(matchRes.status).toBe(200);

    const kitRes = await request(app).post("/api/career/job-agent").send({
      mode: "application-kit",
      targetRole: "UI Fellowship",
      stateSnapshot: ZERO_CLARITY_STARTER_STATE,
    });
    expect(kitRes.status).toBe(200);
    expect(kitRes.body.headline).toContain("1st Year CSE");

    const chatRes = await request(app).post("/api/career/job-agent").send({
      mode: "chat",
      targetRole: "UI Fellowship",
      chatHistory: [],
      userMessage: "Am I ready?",
      stateSnapshot: ZERO_CLARITY_STARTER_STATE,
    });
    expect(chatRes.status).toBe(200);
    expect(chatRes.body.reply).toContain("2-hour test drive");

    const brainRes = await request(app)
      .post("/api/career/brain-plan")
      .send({ stateSnapshot: ZERO_CLARITY_STARTER_STATE });
    expect(brainRes.status).toBe(200);

    const companionRes = await request(app).post("/api/career/companion-chat").send({
      stateSnapshot: ZERO_CLARITY_STARTER_STATE,
      currentBlock: "home",
      chatHistory: [],
      userMessage: "Where do I start?",
    });
    expect(companionRes.status).toBe(200);
  });
});
