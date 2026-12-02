import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import {
  Type,
  ThinkingLevel,
  extractApiErrorInfo,
  generateStructured,
  getGeminiClient,
  MODEL_FALLBACK,
  searchGroundedResearch,
  withRetry,
} from "./server/gemini.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: "1mb" }));

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "CareerOS" });
});

// Block 1: Interest & Skill Discovery (Supports After-10th stream choice through College & Job Seekers)
app.post("/api/career/discover", async (req, res) => {
  try {
    const { profile, answers } = req.body;
    const result = await generateStructured({
      systemInstruction:
        "You are CareerOS, a warm, plain-English career guide for confused students (including right after Class 10). Keep every field VERY BRIEF (1 short sentence, under 18 words) with zero corporate jargon so students never feel overwhelmed.",
      prompt: `Analyze this student's profile and discovery answers, then recommend 3 fitting paths (if they are After 10th / High School, frame tracks as Stream + Degree + Future Career paths; if in College, frame them as Career Tracks + Entry Roles).

Student Profile: ${JSON.stringify(profile)}
Discovery Answers: ${JSON.stringify(answers)}

Return actionable, honest recommendations tailored specifically to their academic stage, weekly hours, and preferences.`,
      thinkingLevel: ThinkingLevel.LOW,
      responseSchema: {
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
                coreSkills: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                entryRoles: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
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
      },
    });
    res.json(result);
  } catch (err) {
    const { status, message } = extractApiErrorInfo(err);
    res.status(status).json({ error: message });
  }
});

// Block 2: Simple Step-by-Step Milestones Roadmap
app.post("/api/career/roadmap", async (req, res) => {
  try {
    const { profile, targetTrack } = req.body;
    const result = await generateStructured({
      systemInstruction:
        "You are CareerOS. Design a super simple, crystal-clear step-by-step roadmap for a student starting from zero. Keep every title, action, and explanation ultra-brief (1 short sentence under 15 words, zero jargon).",
      prompt: `Build an 8-step milestone roadmap tailored to this student's current academic stage (${profile?.year || "Student"}) from where they are now to their target future. Include recommended certifications/skills and one short alternative pathway note inside plainEnglishOverview.

Student Profile: ${JSON.stringify(profile)}
Chosen Target Track / Stream: ${targetTrack || "General Explorer (still deciding)"}

Structure milestones across these 4 phases (2 milestones per phase):
1. "Clarity & Direction"
2. "Core Foundations"
3. "Proof of Work"
4. "Market Readiness"

Set linkedBlock strictly to one of: "discover", "learn", "projects", "opportunities", "job-agent".`,
      thinkingLevel: ThinkingLevel.LOW,
      responseSchema: {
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
      },
    });
    res.json(result);
  } catch (err) {
    const { status, message } = extractApiErrorInfo(err);
    res.status(status).json({ error: message });
  }
});

// Block 3: Learn & Upskill (Skill Gap Analysis + Daily Learning Plan + Grounded Courses & Research)
app.post("/api/career/learning-plan", async (req, res) => {
  try {
    const { profile, targetTrack, currentSkills } = req.body;

    const plan = await generateStructured<{
      gapSummary: string;
      skillGaps: Array<{
        skill: string;
        currentLevel: string;
        targetLevel: string;
        priority: string;
        whyNeeded: string;
        practiceExercise: string;
      }>;
      dailyPlan: Array<{
        dayLabel: string;
        focusTopic: string;
        durationMinutes: number;
        task: string;
        outputCheck: string;
      }>;
    }>({
      systemInstruction:
        "You are CareerOS's Learning Coach. Identify honest skill gaps without overwhelming the student, and generate a practical 5-day daily study routine sized to their weekly availability.",
      prompt: `Student Profile: ${JSON.stringify(profile)}
Target Track: ${targetTrack}
Current Self-Reported Skills: ${JSON.stringify(currentSkills)}

Provide 4 concrete skill gaps, a 5-day focused daily learning plan, and a concise recommendedCoursesSummary naming 3 real free courses or official docs (e.g. CS50, freeCodeCamp, React Docs, Khan Academy, NPTEL, MIT OCW).`,
      thinkingLevel: ThinkingLevel.LOW,
      responseSchema: {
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
      },
    });

    let research = {
      summary: (plan as { recommendedCoursesSummary?: string }).recommendedCoursesSummary ?? "",
      sources: [] as Array<{ title: string; url: string }>,
    };
    try {
      const grounded = await searchGroundedResearch(
        `Best free official documentation and structured beginner courses for ${targetTrack} (${profile?.year || "student"}). Keep to 3 concise bullets.`
      );
      if (grounded.summary) {
        research = grounded;
      }
    } catch {
      // Preserve the generated skill gaps & daily plan even if search grounding hits temporary quota
    }

    res.json({
      gapSummary: plan.gapSummary,
      skillGaps: plan.skillGaps,
      dailyPlan: plan.dailyPlan,
      researchSummary: research.summary,
      researchSources: research.sources,
    });
  } catch (err) {
    const { status, message } = extractApiErrorInfo(err);
    res.status(status).json({ error: message });
  }
});

// Block 4: Personalized Project Ideas + GitHub Portfolio
app.post("/api/career/projects", async (req, res) => {
  try {
    const { profile, targetTrack, currentSkills } = req.body;
    const result = await generateStructured({
      systemInstruction:
        "You are CareerOS's Build Mentor. Propose realistic, resume-worthy student projects matched to their current skills and academic stage—never generic 'todo list' clones. Include a crisp GitHub README markdown template for each project.",
      prompt: `Generate 3 tailored project ideas (one Starter Stretch, one Portfolio Anchor, and one Open-Source / Hackathon Team Build with a beginner-friendly open-source contribution step) for this student.

Student Profile: ${JSON.stringify(profile)}
Target Track: ${targetTrack}
Skills: ${JSON.stringify(currentSkills)}`,
      thinkingLevel: ThinkingLevel.LOW,
      responseSchema: {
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
                techStack: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                estimatedDays: { type: Type.INTEGER },
                githubRepoSlug: { type: Type.STRING },
                buildSteps: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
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
      },
    });
    res.json(result);
  } catch (err) {
    const { status, message } = extractApiErrorInfo(err);
    res.status(status).json({ error: message });
  }
});

// Real Public GitHub Portfolio Fetcher
app.get("/api/github/:username", async (req, res) => {
  const username = req.params.username.trim();
  if (!/^[a-zA-Z0-9-]+$/.test(username)) {
    return res.status(400).json({ error: "Please enter a valid GitHub username." });
  }
  try {
    const headers: Record<string, string> = {
      "User-Agent": "CareerOS-Student-Portfolio",
      Accept: "application/vnd.github+json",
    };
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, { headers }),
      fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=8`,
        { headers }
      ),
    ]);

    if (userRes.status === 404) {
      return res.status(404).json({ error: `GitHub user "${username}" was not found.` });
    }
    if (!userRes.ok) {
      return res
        .status(userRes.status)
        .json({ error: "GitHub API is temporarily unavailable. Try again shortly." });
    }

    const userData = (await userRes.json()) as {
      login: string;
      name: string | null;
      bio: string | null;
      public_repos: number;
      followers: number;
      avatar_url: string;
      html_url: string;
    };

    const reposRaw = reposRes.ok
      ? ((await reposRes.json()) as Array<{
          id: number;
          name: string;
          description: string | null;
          language: string | null;
          stargazers_count: number;
          html_url: string;
          updated_at: string;
          fork: boolean;
        }>)
      : [];

    res.json({
      profile: {
        login: userData.login,
        name: userData.name || userData.login,
        bio: userData.bio || "",
        publicRepos: userData.public_repos,
        followers: userData.followers,
        avatarUrl: userData.avatar_url,
        htmlUrl: userData.html_url,
      },
      repos: reposRaw
        .filter((r) => !r.fork)
        .slice(0, 6)
        .map((r) => ({
          id: r.id,
          name: r.name,
          description: r.description || "No repository description added yet.",
          language: r.language || "Mixed",
          stars: r.stargazers_count,
          url: r.html_url,
          updatedAt: r.updated_at,
        })),
    });
  } catch (err) {
    const { status, message } = extractApiErrorInfo(err);
    res.status(status).json({ error: message });
  }
});

// AI Critique of Synced Public GitHub Repositories
app.post("/api/career/github-critique", async (req, res) => {
  try {
    const { targetTrack, githubData } = req.body;
    const result = await generateStructured({
      systemInstruction:
        "You are CareerOS's Technical Portfolio Reviewer. Critique a student's real public GitHub repositories constructively for recruiters and hackathon teammates.",
      prompt: `Target Track: ${targetTrack}
GitHub Profile & Repositories: ${JSON.stringify(githubData)}

Give an honest 2-sentence portfolio summary, which repo should be pinned first, and 3 concrete improvements (e.g., missing descriptions, README sections, or missing demo links).`,
      thinkingLevel: ThinkingLevel.LOW,
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          overallVerdict: { type: Type.STRING },
          topRepoToPin: { type: Type.STRING },
          improvements: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: ["overallVerdict", "topRepoToPin", "improvements"],
      },
    });
    res.json(result);
  } catch (err) {
    const { status, message } = extractApiErrorInfo(err);
    res.status(status).json({ error: message });
  }
});

// Block 5: Opportunities Discovery (Hackathons, Ideathons, Scholarships) with Google Search grounding and structured Gemini fallback
app.post("/api/career/opportunities", async (req, res) => {
  try {
    const { profile, targetTrack } = req.body;
    const todayIso = new Date().toISOString().slice(0, 10);

    let searchResult: { summary: string; sources: Array<{ title: string; url: string }> } = {
      summary: "",
      sources: [],
    };
    let parsedOpportunities: Array<{
      id: string;
      title: string;
      category: string;
      organizer: string;
      deadlineIso: string;
      locationOrFormat: string;
      reward: string;
      whyFit: string;
      prepTip: string;
      url: string;
    }> = [];

    try {
      searchResult = await searchGroundedResearch(
        `Find 5 active or upcoming student hackathons, ideathons, beginner fellowships, or STEM/college scholarships open after ${todayIso} for "${targetTrack}" and "${profile?.year || "student"}" in "${profile?.location || "Global / Remote"}".
Return ONLY a valid JSON object matching this shape (no markdown commentary outside JSON):
{
  "opportunities": [
    {
      "id": "opp-1",
      "title": "...",
      "category": "Hackathon" | "Ideathon" | "Scholarship",
      "organizer": "...",
      "deadlineIso": "YYYY-MM-DD",
      "locationOrFormat": "...",
      "reward": "...",
      "whyFit": "...",
      "prepTip": "...",
      "url": "https://..."
    }
  ]
}`
      );

      const trimmed = searchResult.summary.trim();
      const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
      const rawJson = fenced ? fenced[1].trim() : trimmed;
      const objStart = rawJson.indexOf("{");
      const objEnd = rawJson.lastIndexOf("}");
      if (objStart !== -1 && objEnd > objStart) {
        const parsed = JSON.parse(rawJson.slice(objStart, objEnd + 1)) as {
          opportunities?: typeof parsedOpportunities;
        };
        if (Array.isArray(parsed.opportunities)) {
          parsedOpportunities = parsed.opportunities;
        }
      }
    } catch {
      parsedOpportunities = [];
    }

    if (parsedOpportunities.length === 0) {
      const structured = await generateStructured<{
        opportunities: typeof parsedOpportunities;
      }>({
        systemInstruction:
          "You are CareerOS's Opportunity Scout. Recommend 5 realistic, student-friendly hackathons, ideathons, workshops/fellowships, and scholarships tailored to the student's academic stage and track, using well-known platforms (Devpost, MLH, Kaggle, GitHub Campus, national student scholarships) and upcoming YYYY-MM-DD deadlines strictly after today.",
        prompt: `Today's date: ${todayIso}
Student Profile: ${JSON.stringify(profile)}
Target Track: ${targetTrack}
${searchResult.summary ? `Search Notes:\n${searchResult.summary}` : ""}
${searchResult.sources.length > 0 ? `Verified URLs: ${JSON.stringify(searchResult.sources)}` : ""}

Set category strictly to "Hackathon", "Ideathon", "Scholarship", or "Fellowship".`,
        thinkingLevel: ThinkingLevel.LOW,
        responseSchema: {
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
        },
      });
      parsedOpportunities = structured.opportunities;
    }

    const fallbackUrl = searchResult.sources[0]?.url || "https://devpost.com/hackathons";
    const normalized = parsedOpportunities.map((opp, idx) => {
      const parsedDate = new Date(`${opp.deadlineIso}T12:00:00`);
      const minDate = new Date();
      minDate.setDate(minDate.getDate() + (idx + 1) * 5);
      const safeDeadline =
        Number.isNaN(parsedDate.getTime()) || parsedDate.getTime() < Date.now()
          ? minDate.toISOString().slice(0, 10)
          : opp.deadlineIso;
      const safeUrl =
        opp.url && opp.url.startsWith("http")
          ? opp.url
          : searchResult.sources[idx % Math.max(1, searchResult.sources.length)]?.url || fallbackUrl;
      return {
        ...opp,
        id: opp.id || `opp-live-${Date.now()}-${idx}`,
        deadlineIso: safeDeadline,
        url: safeUrl,
      };
    });

    res.json({
      opportunities: normalized,
      sources: searchResult.sources,
    });
  } catch (err) {
    const { status, message } = extractApiErrorInfo(err);
    res.status(status).json({ error: message });
  }
});

// Block 6: Connected AI Career Job Agent
app.post("/api/career/job-agent", async (req, res) => {
  try {
    const { mode, stateSnapshot, targetRole, chatHistory, userMessage } = req.body;

    if (mode === "match-roles") {
      const result = await generateStructured({
        systemInstruction:
          "You are CareerOS's Student Readiness & Career Agent. CareerOS is NOT a job portal—it is a step-by-step student guide. Evaluate the student's actual stage, milestones, skill gaps, and projects. Suggest 4 realistic future roles or starter fellowships they are growing toward, clearly telling them if they are ready yet and what exact step to finish before applying.",
        prompt: `Evaluate this student's full CareerOS state and match 4 realistic internships, fellowships, or entry-level roles.

Student Brain Snapshot: ${JSON.stringify(stateSnapshot)}`,
        thinkingLevel: ThinkingLevel.LOW,
        responseSchema: {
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
        },
      });
      return res.json(result);
    }

    if (mode === "application-kit") {
      const result = await generateStructured({
        systemInstruction:
          "You are CareerOS's Student Readiness Guide—NOT a resume template builder. Based ONLY on the student's real skills and projects, write: (1) a ready-to-use LinkedIn & GitHub student headline, (2) 3 plain-English talking points explaining what they learned or built, (3) a short intro note for LinkedIn or a mentor/team lead, and (4) 1 honest tip on what to prove first.",
        prompt: `Target Role: ${targetRole}
Student Brain Snapshot: ${JSON.stringify(stateSnapshot)}`,
        thinkingLevel: ThinkingLevel.LOW,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            headline: { type: Type.STRING },
            resumeBullets: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            outreachMessage: { type: Type.STRING },
            recruiterScreeningTip: { type: Type.STRING },
          },
          required: ["headline", "resumeBullets", "outreachMessage", "recruiterScreeningTip"],
        },
      });
      return res.json(result);
    }

    // Interactive Job Agent Coaching / Mock Interview Chat
    const reply = await withRetry(async (modelName) => {
      const ai = getGeminiClient();
      const isLite = modelName === MODEL_FALLBACK;
      const formattedHistory = Array.isArray(chatHistory)
        ? chatHistory
            .map(
              (m: { role: string; content: string }) =>
                `${m.role === "user" ? "Student" : "Agent"}: ${m.content}`
            )
            .join("\n")
        : "";

      const response = await ai.models.generateContent({
        model: modelName,
        contents: `Student Full CareerOS Memory:
${JSON.stringify(stateSnapshot)}

Target Role Focus: ${targetRole || stateSnapshot?.targetTrack || "First Internship"}

Conversation History:
${formattedHistory}

Student's New Message: ${userMessage}`,
        config: {
          systemInstruction:
            "You are the connected AI Career Job Agent inside CareerOS. You know the student's exact projects, milestones, skills, and deadlines. Be concise, proactive, and tactical. If they ask for a mock interview, ask ONE sharp role-specific question referencing one of their projects or skills, and critique their previous answer constructively.",
          thinkingConfig: { thinkingLevel: isLite ? ThinkingLevel.MINIMAL : ThinkingLevel.LOW },
        },
      });
      return response.text ?? "Let's review your next career move together.";
    });

    res.json({ reply });
  } catch (err) {
    const { status, message } = extractApiErrorInfo(err);
    res.status(status).json({ error: message });
  }
});

// Block 7: The Brain (Proactive Weekly Action Plan & Companion Memory Synthesis)
app.post("/api/career/brain-plan", async (req, res) => {
  try {
    const { stateSnapshot } = req.body;
    const todayIso = new Date().toISOString().slice(0, 10);

    const result = await generateStructured({
      systemInstruction:
        "You are The Brain of CareerOS. Reference the student's actual stage, unfinished steps, skill gaps, and deadlines. Keep every message and weekly task ultra-brief (1 crisp sentence under 16 words, plain English, zero jargon).",
      prompt: `Today's date: ${todayIso}
Synthesize this student's entire CareerOS state and tell them proactively what to do next and their concrete weekly action plan.

Student State Snapshot: ${JSON.stringify(stateSnapshot)}

linkedBlock values must be one of: "discover", "roadmap", "learn", "projects", "opportunities", "job-agent", "journey".`,
      thinkingLevel: ThinkingLevel.LOW,
      responseSchema: {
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
      },
    });

    res.json(result);
  } catch (err) {
    const { status, message } = extractApiErrorInfo(err);
    res.status(status).json({ error: message });
  }
});

// Inbuilt Personal AI Companion Chat (Global Memory-Aware Advisor)
app.post("/api/career/companion-chat", async (req, res) => {
  try {
    const { stateSnapshot, chatHistory, userMessage, currentBlock } = req.body;
    const reply = await withRetry(async (modelName) => {
      const ai = getGeminiClient();
      const isLite = modelName === MODEL_FALLBACK;
      const formattedHistory = Array.isArray(chatHistory)
        ? chatHistory
            .map(
              (m: { role: string; content: string }) =>
                `${m.role === "user" ? "Student" : "Companion"}: ${m.content}`
            )
            .join("\n")
        : "";

      const response = await ai.models.generateContent({
        model: modelName,
        contents: `Student Full CareerOS Memory:
${JSON.stringify(stateSnapshot)}

Student is currently viewing block: ${currentBlock || "journey"}

Previous Conversation:
${formattedHistory}

Student Question: ${userMessage}`,
        config: {
          systemInstruction:
            "You are CareerOS's proactive Personal Career Guide—NOT a generic Q&A chatbot. Never give generic internet advice. Always ground your guidance in the student's name, stage, weekly hours, target track, skills, projects, and deadlines. Tell them clearly what to do next and which CareerOS tab to open (Discover, Roadmap, Learn & Build, Opportunities, or Career Agent).",
          thinkingConfig: { thinkingLevel: isLite ? ThinkingLevel.MINIMAL : ThinkingLevel.LOW },
        },
      });
      return response.text ?? "Let's look at your next step in CareerOS.";
    });

    res.json({ reply });
  } catch (err) {
    const { status, message } = extractApiErrorInfo(err);
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CareerOS server running at http://localhost:${PORT}`);
  });
}

if (process.env.NODE_ENV !== "test" && !process.env.VITEST) {
  startServer();
}
