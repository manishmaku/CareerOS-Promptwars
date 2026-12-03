// @vitest-environment node
import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ZERO_CLARITY_STARTER_STATE } from "../../src/data/initialState";
import {
  capArray,
  createApiRateLimiter,
  isRecord,
  isValidGitHubUsername,
  safeHttpUrl,
  sanitizeString,
  securityHeaders,
} from "../validation";
import { extractApiErrorInfo, parseJsonSafe } from "../gemini";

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

describe("server/validation security & sanitization helpers", () => {
  it("validates records, string bounds, GitHub usernames, and safe HTTP URLs", () => {
    expect(isRecord({ ok: true })).toBe(true);
    expect(isRecord([])).toBe(false);
    expect(isRecord(null)).toBe(false);

    expect(sanitizeString("  hello  ", 3)).toBe("hel");
    expect(sanitizeString(123)).toBe("");

    expect(isValidGitHubUsername("octocat")).toBe(true);
    expect(isValidGitHubUsername("rohan-cse-2026")).toBe(true);
    expect(isValidGitHubUsername("-bad")).toBe(false);
    expect(isValidGitHubUsername("bad user!")).toBe(false);

    expect(safeHttpUrl("https://devpost.com/hackathons")).toBe("https://devpost.com/hackathons");
    expect(safeHttpUrl("http://example.com/guide")).toBe("http://example.com/guide");
    expect(safeHttpUrl("javascript:alert(1)", "https://safe.example")).toBe("https://safe.example");
    expect(safeHttpUrl("data:text/html,hi", "https://safe.example")).toBe("https://safe.example");
    expect(safeHttpUrl(null, "https://safe.example")).toBe("https://safe.example");

    expect(capArray([1, 2, 3, 4], 2)).toEqual([1, 2]);
    expect(capArray("not-array")).toEqual([]);
  });

  it("enforces production CSP/HSTS headers and maps Gemini error codes safely", async () => {
    const prevEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = "production";
    const prodApp = express();
    prodApp.use(securityHeaders);
    prodApp.get("/prod", (_req, res) => res.json({ ok: true }));
    const res = await request(prodApp).get("/prod");
    process.env.NODE_ENV = prevEnv;

    expect(res.headers["content-security-policy"]).toContain("default-src 'self'");
    expect(res.headers["strict-transport-security"]).toContain("max-age=31536000");

    expect(extractApiErrorInfo(new Error("403 API_KEY_INVALID")).status).toBe(403);
    expect(extractApiErrorInfo(new Error("429 RESOURCE_EXHAUSTED")).status).toBe(429);
    expect(extractApiErrorInfo(new Error("503 UNAVAILABLE")).status).toBe(503);
    expect(() => parseJsonSafe("", "test")).toThrow(/Empty response/);
    expect(() => parseJsonSafe("{bad json", "test")).toThrow(/Could not parse/);
  });

  it("enforces security headers and rate limiting", async () => {
    const testApp = express();
    testApp.use(securityHeaders);
    testApp.use(createApiRateLimiter({ windowMs: 60_000, maxRequests: 2, skipInTest: false }));
    testApp.get("/ping", (_req, res) => res.json({ ok: true }));

    const r1 = await request(testApp).get("/ping");
    expect(r1.status).toBe(200);
    expect(r1.headers["x-content-type-options"]).toBe("nosniff");
    expect(r1.headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(r1.headers["x-dns-prefetch-control"]).toBe("off");

    const r2 = await request(testApp).get("/ping");
    expect(r2.status).toBe(200);

    const r3 = await request(testApp).get("/ping");
    expect(r3.status).toBe(429);
    expect(r3.body.error).toMatch(/Too many requests/i);
  });
});

describe("server API validation, security headers, and extended route coverage", () => {
  beforeEach(() => {
    process.env.GEMINI_API_KEY = "test-key-123";
    mockGenerateContent.mockReset();
    vi.restoreAllMocks();
  });

  it("sets security headers, disables x-powered-by, and rejects malformed JSON or unknown routes", async () => {
    const health = await request(app).get("/api/health");
    expect(health.status).toBe(200);
    expect(health.headers["x-powered-by"]).toBeUndefined();
    expect(health.headers["x-content-type-options"]).toBe("nosniff");

    const badJson = await request(app)
      .post("/api/career/discover")
      .set("Content-Type", "application/json")
      .send("{invalid-json");
    expect(badJson.status).toBe(400);
    expect(badJson.body.error).toMatch(/Invalid JSON/i);

    const notFound = await request(app).get("/api/does-not-exist");
    expect(notFound.status).toBe(404);
  });

  it("returns 400 Bad Request for missing required payloads on career endpoints", async () => {
    expect((await request(app).post("/api/career/discover").send({})).status).toBe(400);
    expect((await request(app).post("/api/career/roadmap").send({})).status).toBe(400);
    expect((await request(app).post("/api/career/learning-plan").send({})).status).toBe(400);
    expect((await request(app).post("/api/career/projects").send({})).status).toBe(400);
    expect((await request(app).post("/api/career/github-critique").send({})).status).toBe(400);
    expect((await request(app).post("/api/career/opportunities").send({})).status).toBe(400);
    expect((await request(app).post("/api/career/brain-plan").send({})).status).toBe(400);
    expect((await request(app).post("/api/career/companion-chat").send({})).status).toBe(400);
    expect(
      (
        await request(app).post("/api/career/companion-chat").send({
          stateSnapshot: ZERO_CLARITY_STARTER_STATE,
          userMessage: "   ",
        })
      ).status
    ).toBe(400);
    expect(
      (
        await request(app).post("/api/career/job-agent").send({
          mode: "application-kit",
          stateSnapshot: ZERO_CLARITY_STARTER_STATE,
        })
      ).status
    ).toBe(400);
    expect(
      (
        await request(app).post("/api/career/job-agent").send({
          mode: "chat",
          stateSnapshot: ZERO_CLARITY_STARTER_STATE,
          userMessage: "",
        })
      ).status
    ).toBe(400);
  });

  it("handles roadmap, projects, github-critique, and search-grounded learning-plan & opportunities", async () => {
    mockGenerateContent
      .mockResolvedValueOnce({
        text: JSON.stringify({
          roadmapTitle: "30-Day UI Path",
          plainEnglishOverview: "Includes design alternative.",
          milestones: [],
        }),
      })
      .mockResolvedValueOnce({
        text: JSON.stringify({
          projects: [
            {
              id: "p1",
              tier: "Open Source",
              title: "Campus Gallery",
              problemStatement: "Showcase photos",
              whyMatchedToYou: "Photography + UI",
              techStack: ["React"],
              estimatedDays: 4,
              githubRepoSlug: "campus-gallery",
              buildSteps: ["Create grid"],
              readmeTemplate: "# Campus Gallery",
            },
          ],
        }),
      })
      .mockResolvedValueOnce({
        text: JSON.stringify({
          overallVerdict: "Great start",
          topRepoToPin: "campus-gallery",
          improvements: ["Add screenshots"],
        }),
      })
      .mockResolvedValueOnce({
        text: JSON.stringify({
          gapSummary: "Learn Flexbox",
          recommendedCoursesSummary: "MDN",
          skillGaps: [],
          dailyPlan: [],
        }),
      })
      .mockResolvedValueOnce({
        text: "- React Docs\n- MDN Web Docs",
        candidates: [
          {
            groundingMetadata: {
              groundingChunks: [
                { web: { uri: "https://react.dev", title: "React Docs" } },
                { web: { uri: "https://developer.mozilla.org", title: "MDN" } },
              ],
            },
          },
        ],
      })
      .mockResolvedValueOnce({
        text: JSON.stringify({
          opportunities: [
            {
              id: "opp-direct",
              title: "AI Campus Hackathon",
              category: "Hackathon",
              organizer: "Devpost",
              deadlineIso: "2028-05-01",
              locationOrFormat: "Online",
              reward: "$500",
              whyFit: "Beginner friendly",
              prepTip: "Build a clean demo",
              url: "javascript:alert(1)",
            },
          ],
        }),
        candidates: [
          {
            groundingMetadata: {
              groundingChunks: [
                { web: { uri: "https://devpost.com/hackathons", title: "Devpost" } },
              ],
            },
          },
        ],
      });

    const roadmapRes = await request(app).post("/api/career/roadmap").send({
      profile: ZERO_CLARITY_STARTER_STATE.profile,
      targetTrack: "Front-End UI Developer",
    });
    expect(roadmapRes.status).toBe(200);
    expect(roadmapRes.body.roadmapTitle).toBe("30-Day UI Path");

    const projRes = await request(app).post("/api/career/projects").send({
      profile: ZERO_CLARITY_STARTER_STATE.profile,
      targetTrack: "Front-End UI Developer",
      currentSkills: ZERO_CLARITY_STARTER_STATE.skills,
    });
    expect(projRes.status).toBe(200);
    expect(projRes.body.projects[0].title).toBe("Campus Gallery");

    const critiqueRes = await request(app).post("/api/career/github-critique").send({
      targetTrack: "Front-End UI Developer",
      githubData: { profile: { login: "rohan" }, repos: [] },
    });
    expect(critiqueRes.status).toBe(200);
    expect(critiqueRes.body.topRepoToPin).toBe("campus-gallery");

    const learnRes = await request(app).post("/api/career/learning-plan").send({
      profile: ZERO_CLARITY_STARTER_STATE.profile,
      targetTrack: "Front-End UI Developer",
      currentSkills: ZERO_CLARITY_STARTER_STATE.skills,
    });
    expect(learnRes.status).toBe(200);
    expect(learnRes.body.researchSources).toHaveLength(2);

    const oppRes = await request(app).post("/api/career/opportunities").send({
      profile: ZERO_CLARITY_STARTER_STATE.profile,
      targetTrack: "Front-End UI Developer",
    });
    expect(oppRes.status).toBe(200);
    // Unsafe javascript: URL sanitized back to verified https fallback
    expect(oppRes.body.opportunities[0].url).toBe("https://devpost.com/hackathons");
  });

  it("handles GitHub 404 and upstream outages cleanly without leaking secrets", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce({ ok: false, status: 404 } as Response)
      .mockResolvedValueOnce({ ok: true, status: 200 } as Response);

    const missing = await request(app).get("/api/github/nobody-here-999");
    expect(missing.status).toBe(404);
    expect(missing.body.error).toContain("not found");

    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce({ ok: false, status: 502 } as Response)
      .mockResolvedValueOnce({ ok: false, status: 502 } as Response);

    const outage = await request(app).get("/api/github/octocat");
    expect(outage.status).toBe(502);
    expect(JSON.stringify(outage.body)).not.toContain("test-key-123");

    vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(new Error("Network socket timeout"));
    const crashed = await request(app).get("/api/github/octocat");
    expect(crashed.status).toBe(500);
    expect(crashed.body.error).toContain("Network socket timeout");
  });

  it("handles job-agent match-roles, application-kit, chat, and expired rate-limit cleanup", async () => {
    mockGenerateContent
      .mockResolvedValueOnce({
        text: JSON.stringify({
          readinessSummary: "Focus on 1 visual project first.",
          readinessStageLabel: "Stage 1 Builder",
          matches: [
            {
              id: "m1",
              roleTitle: "Frontend Design Intern",
              companyType: "Product Startup",
              matchLevel: "Growing Toward",
              whyYouMatch: "HTML + photography aesthetic",
              missingBeforeApplying: "Complete React layout project",
              tailoredPitch: "I craft fast student tools.",
              recommendedProjectToHighlight: "LensVault",
            },
          ],
        }),
      })
      .mockResolvedValueOnce({
        text: JSON.stringify({
          headline: "B.Tech CSE Builder | React & Visual UI",
          resumeBullets: ["Built responsive gallery in React"],
          outreachMessage: "Hi, I am Rohan sharing my UI build.",
          recruiterScreeningTip: "Share live demo URL first.",
        }),
      })
      .mockResolvedValueOnce({
        text: "Highlight your layout symmetry and keyboard accessibility.",
      });

    const matchesRes = await request(app).post("/api/career/job-agent").send({
      mode: "match-roles",
      stateSnapshot: ZERO_CLARITY_STARTER_STATE,
    });
    expect(matchesRes.status).toBe(200);
    expect(matchesRes.body.matches[0].roleTitle).toBe("Frontend Design Intern");

    const kitRes = await request(app).post("/api/career/job-agent").send({
      mode: "application-kit",
      targetRole: "Frontend Design Intern",
      stateSnapshot: ZERO_CLARITY_STARTER_STATE,
    });
    expect(kitRes.status).toBe(200);
    expect(kitRes.body.headline).toContain("B.Tech CSE");

    const chatRes = await request(app).post("/api/career/job-agent").send({
      mode: "chat",
      targetRole: "Frontend Design Intern",
      stateSnapshot: ZERO_CLARITY_STARTER_STATE,
      chatHistory: [{ role: "user", content: "How should I pitch my project?" }],
      userMessage: "Any quick tip?",
    });
    expect(chatRes.status).toBe(200);
    expect(chatRes.body.reply).toContain("keyboard accessibility");

    // Verify expired entry cleanup when cache exceeds 500 IPs
    vi.useFakeTimers();
    const pruneApp = express();
    pruneApp.set("trust proxy", true);
    pruneApp.use(createApiRateLimiter({ windowMs: 1000, maxRequests: 5, skipInTest: false }));
    pruneApp.get("/ok", (_req, res) => res.json({ ok: true }));

    for (let i = 0; i <= 501; i++) {
      const octet1 = Math.floor(i / 250) + 1;
      const octet2 = (i % 250) + 1;
      await request(pruneApp).get("/ok").set("X-Forwarded-For", `10.0.${octet1}.${octet2}`);
    }
    vi.advanceTimersByTime(1500);
    const afterExpiry = await request(pruneApp).get("/ok").set("X-Forwarded-For", "10.9.9.9");
    expect(afterExpiry.status).toBe(200);
    vi.useRealTimers();
  });

  it("handles missing GEMINI_API_KEY and 500/503 error responses across all career endpoints cleanly", async () => {
    delete process.env.GEMINI_API_KEY;
    const noKeyRes = await request(app).post("/api/career/discover").send({
      profile: ZERO_CLARITY_STARTER_STATE.profile,
      answers: ZERO_CLARITY_STARTER_STATE.discoveryAnswers,
    });
    expect(noKeyRes.status).toBe(503);
    expect(noKeyRes.body.error).toContain("GEMINI_API_KEY");

    process.env.GEMINI_API_KEY = "test-key-123";
    mockGenerateContent.mockRejectedValue(new Error("Internal model fault"));

    expect(
      (
        await request(app).post("/api/career/roadmap").send({
          profile: ZERO_CLARITY_STARTER_STATE.profile,
        })
      ).status
    ).toBe(500);

    expect(
      (
        await request(app).post("/api/career/learning-plan").send({
          profile: ZERO_CLARITY_STARTER_STATE.profile,
          currentSkills: [],
        })
      ).status
    ).toBe(500);

    expect(
      (
        await request(app).post("/api/career/projects").send({
          profile: ZERO_CLARITY_STARTER_STATE.profile,
          currentSkills: [],
        })
      ).status
    ).toBe(500);

    expect(
      (
        await request(app).post("/api/career/github-critique").send({
          githubData: { profile: {}, repos: [] },
        })
      ).status
    ).toBe(500);

    expect(
      (
        await request(app).post("/api/career/opportunities").send({
          profile: ZERO_CLARITY_STARTER_STATE.profile,
        })
      ).status
    ).toBe(500);

    expect(
      (
        await request(app).post("/api/career/brain-plan").send({
          stateSnapshot: ZERO_CLARITY_STARTER_STATE,
        })
      ).status
    ).toBe(500);

    expect(
      (
        await request(app).post("/api/career/companion-chat").send({
          stateSnapshot: ZERO_CLARITY_STARTER_STATE,
          userMessage: "Help me pick a track",
        })
      ).status
    ).toBe(500);

    expect(
      (
        await request(app).post("/api/career/job-agent").send({
          mode: "match-roles",
          stateSnapshot: ZERO_CLARITY_STARTER_STATE,
        })
      ).status
    ).toBe(500);
  });
});


