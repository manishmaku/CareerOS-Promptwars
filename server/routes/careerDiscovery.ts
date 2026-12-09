import { Router } from "express";
import {
  ThinkingLevel,
  generateStructured,
  searchGroundedResearch,
  sendApiError,
} from "../gemini.ts";
import {
  DISCOVER_RESPONSE_SCHEMA,
  LEARNING_PLAN_RESPONSE_SCHEMA,
  ROADMAP_RESPONSE_SCHEMA,
} from "../schemas/careerSchemas.ts";
import { capArray, isRecord, sanitizeString } from "../validation.ts";

export const careerDiscoveryRouter = Router();

// Block 1: Interest & Skill Discovery
careerDiscoveryRouter.post("/discover", async (req, res) => {
  if (!isRecord(req.body) || !isRecord(req.body.profile) || !isRecord(req.body.answers)) {
    return res.status(400).json({ error: "Student profile and discovery answers are required." });
  }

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
      responseSchema: DISCOVER_RESPONSE_SCHEMA,
    });
    res.json(result);
  } catch (err) {
    sendApiError(res, err);
  }
});

// Block 2: Simple Step-by-Step Milestones Roadmap
careerDiscoveryRouter.post("/roadmap", async (req, res) => {
  if (!isRecord(req.body) || !isRecord(req.body.profile)) {
    return res.status(400).json({ error: "Student profile is required to generate a roadmap." });
  }

  try {
    const { profile } = req.body;
    const targetTrack = sanitizeString(req.body.targetTrack, 180) || "General Explorer (still deciding)";
    const yearLabel = sanitizeString(profile.year, 120) || "Student";

    const result = await generateStructured({
      systemInstruction:
        "You are CareerOS. Design a super simple, crystal-clear step-by-step roadmap for a student starting from zero. Keep every title, action, and explanation ultra-brief (1 short sentence under 15 words, zero jargon).",
      prompt: `Build an 8-step milestone roadmap tailored to this student's current academic stage (${yearLabel}) from where they are now to their target future. Include recommended certifications/skills and one short alternative pathway note inside plainEnglishOverview.

Student Profile: ${JSON.stringify(profile)}
Chosen Target Track / Stream: ${targetTrack}

Structure milestones across these 4 phases (2 milestones per phase):
1. "Clarity & Direction"
2. "Core Foundations"
3. "Proof of Work"
4. "Market Readiness"

Set linkedBlock strictly to one of: "discover", "learn", "projects", "opportunities", "job-agent".`,
      thinkingLevel: ThinkingLevel.LOW,
      responseSchema: ROADMAP_RESPONSE_SCHEMA,
    });
    res.json(result);
  } catch (err) {
    sendApiError(res, err);
  }
});

// Block 3: Learn & Upskill (Skill Gap Analysis + Daily Learning Plan + Grounded Courses & Research)
careerDiscoveryRouter.post("/learning-plan", async (req, res) => {
  if (!isRecord(req.body) || !isRecord(req.body.profile) || !Array.isArray(req.body.currentSkills)) {
    return res
      .status(400)
      .json({ error: "Student profile and current skills array are required." });
  }

  try {
    const { profile } = req.body;
    const currentSkills = capArray(req.body.currentSkills, 40);
    const targetTrack = sanitizeString(req.body.targetTrack, 180) || "General Explorer";
    const yearLabel = sanitizeString(profile.year, 120) || "student";

    const plan = await generateStructured<{
      gapSummary: string;
      recommendedCoursesSummary?: string;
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
      responseSchema: LEARNING_PLAN_RESPONSE_SCHEMA,
    });

    let research = {
      summary: plan.recommendedCoursesSummary ?? "",
      sources: [] as Array<{ title: string; url: string }>,
    };
    try {
      const grounded = await searchGroundedResearch(
        `Best free official documentation and structured beginner courses for ${targetTrack} (${yearLabel}). Keep to 3 concise bullets.`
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
    sendApiError(res, err);
  }
});
