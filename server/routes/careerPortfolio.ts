import { Router } from "express";
import {
  ThinkingLevel,
  generateStructured,
  searchGroundedResearch,
  sendApiError,
} from "../gemini.ts";
import {
  GITHUB_CRITIQUE_RESPONSE_SCHEMA,
  OPPORTUNITIES_RESPONSE_SCHEMA,
  PROJECTS_RESPONSE_SCHEMA,
} from "../schemas/careerSchemas.ts";
import { capArray, isRecord, safeHttpUrl, sanitizeString } from "../validation.ts";

export const careerPortfolioRouter = Router();

// Block 4: Personalized Project Ideas
careerPortfolioRouter.post("/projects", async (req, res) => {
  if (!isRecord(req.body) || !isRecord(req.body.profile) || !Array.isArray(req.body.currentSkills)) {
    return res
      .status(400)
      .json({ error: "Student profile and current skills array are required." });
  }

  try {
    const { profile } = req.body;
    const currentSkills = capArray(req.body.currentSkills, 40);
    const targetTrack = sanitizeString(req.body.targetTrack, 180) || "General Explorer";

    const result = await generateStructured({
      systemInstruction:
        "You are CareerOS's Build Mentor. Propose realistic, resume-worthy student projects matched to their current skills and academic stage—never generic 'todo list' clones. Include a crisp GitHub README markdown template for each project.",
      prompt: `Generate 3 tailored project ideas (one Starter Stretch, one Portfolio Anchor, and one Open-Source / Hackathon Team Build with a beginner-friendly open-source contribution step) for this student.

Student Profile: ${JSON.stringify(profile)}
Target Track: ${targetTrack}
Skills: ${JSON.stringify(currentSkills)}`,
      thinkingLevel: ThinkingLevel.LOW,
      responseSchema: PROJECTS_RESPONSE_SCHEMA,
    });
    res.json(result);
  } catch (err) {
    sendApiError(res, err);
  }
});

// AI Critique of Synced Public GitHub Repositories
careerPortfolioRouter.post("/github-critique", async (req, res) => {
  if (!isRecord(req.body) || !isRecord(req.body.githubData)) {
    return res.status(400).json({ error: "Synced GitHub portfolio data is required." });
  }

  try {
    const { githubData } = req.body;
    const targetTrack = sanitizeString(req.body.targetTrack, 180) || "General Explorer";

    const result = await generateStructured({
      systemInstruction:
        "You are CareerOS's Technical Portfolio Reviewer. Critique a student's real public GitHub repositories constructively for mentors and hackathon teammates.",
      prompt: `Target Track: ${targetTrack}
GitHub Profile & Repositories: ${JSON.stringify(githubData)}

Give an honest 2-sentence portfolio summary, which repo should be pinned first, and 3 concrete improvements (e.g., missing descriptions, README sections, or missing demo links).`,
      thinkingLevel: ThinkingLevel.LOW,
      responseSchema: GITHUB_CRITIQUE_RESPONSE_SCHEMA,
    });
    res.json(result);
  } catch (err) {
    sendApiError(res, err);
  }
});

// Block 5: Opportunities Discovery (Hackathons, Ideathons, Fellowships, Scholarships)
careerPortfolioRouter.post("/opportunities", async (req, res) => {
  if (!isRecord(req.body) || !isRecord(req.body.profile)) {
    return res.status(400).json({ error: "Student profile is required to scout opportunities." });
  }

  try {
    const { profile } = req.body;
    const targetTrack = sanitizeString(req.body.targetTrack, 180) || "General Explorer";
    const yearLabel = sanitizeString(profile.year, 120) || "student";
    const locationLabel = sanitizeString(profile.location, 120) || "Global / Remote";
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
        `Find 5 active or upcoming student hackathons, ideathons, beginner fellowships, or STEM/college scholarships open after ${todayIso} for "${targetTrack}" and "${yearLabel}" in "${locationLabel}".
Return ONLY a valid JSON object matching this shape (no markdown commentary outside JSON):
{
  "opportunities": [
    {
      "id": "opp-1",
      "title": "...",
      "category": "Hackathon" | "Ideathon" | "Scholarship" | "Fellowship",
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
        responseSchema: OPPORTUNITIES_RESPONSE_SCHEMA,
      });
      parsedOpportunities = structured.opportunities;
    }

    const fallbackUrl = safeHttpUrl(searchResult.sources[0]?.url, "https://devpost.com/hackathons");
    const normalized = parsedOpportunities.map((opp, idx) => {
      const parsedDate = new Date(`${opp.deadlineIso}T12:00:00`);
      const minDate = new Date();
      minDate.setDate(minDate.getDate() + (idx + 1) * 5);
      const safeDeadline =
        Number.isNaN(parsedDate.getTime()) || parsedDate.getTime() < Date.now()
          ? minDate.toISOString().slice(0, 10)
          : opp.deadlineIso;
      const candidateSourceUrl =
        searchResult.sources[idx % Math.max(1, searchResult.sources.length)]?.url || fallbackUrl;
      return {
        ...opp,
        id: opp.id || `opp-live-${Date.now()}-${idx}`,
        deadlineIso: safeDeadline,
        url: safeHttpUrl(opp.url, safeHttpUrl(candidateSourceUrl, fallbackUrl)),
      };
    });

    res.json({
      opportunities: normalized,
      sources: searchResult.sources,
    });
  } catch (err) {
    sendApiError(res, err);
  }
});
