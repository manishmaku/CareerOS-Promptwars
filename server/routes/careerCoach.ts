import { Router } from "express";
import {
  ThinkingLevel,
  generateStructured,
  generateTextReply,
  sendApiError,
} from "../gemini.ts";
import {
  APPLICATION_KIT_RESPONSE_SCHEMA,
  BRAIN_PLAN_RESPONSE_SCHEMA,
  JOB_MATCHES_RESPONSE_SCHEMA,
} from "../schemas/careerSchemas.ts";
import { capArray, isRecord, sanitizeString } from "../validation.ts";

export const careerCoachRouter = Router();

function formatChatHistory(chatHistory: unknown, speakerLabel: string): string {
  return capArray<{ role?: string; content?: unknown }>(chatHistory, 20)
    .slice(-12)
    .map((m) => `${m.role === "user" ? "Student" : speakerLabel}: ${sanitizeString(m.content, 800)}`)
    .join("\n");
}

// Block 6: Connected AI Career Readiness & Identity Agent
careerCoachRouter.post("/job-agent", async (req, res) => {
  if (!isRecord(req.body) || !isRecord(req.body.stateSnapshot)) {
    return res.status(400).json({ error: "CareerOS state snapshot is required." });
  }

  try {
    const { mode, stateSnapshot, chatHistory } = req.body;
    const targetRole = sanitizeString(req.body.targetRole, 180);
    const userMessage = sanitizeString(req.body.userMessage, 1500);

    if (mode === "match-roles") {
      const result = await generateStructured({
        systemInstruction:
          "You are CareerOS's Student Readiness & Career Agent. CareerOS is NOT a job portal—it is a step-by-step student guide. Evaluate the student's actual stage, milestones, skill gaps, and projects. Suggest 4 realistic future roles or starter fellowships they are growing toward, clearly telling them if they are ready yet and what exact step to finish before applying.",
        prompt: `Evaluate this student's full CareerOS state and match 4 realistic internships, fellowships, or entry-level roles.

Student Brain Snapshot: ${JSON.stringify(stateSnapshot)}`,
        thinkingLevel: ThinkingLevel.LOW,
        responseSchema: JOB_MATCHES_RESPONSE_SCHEMA,
      });
      return res.json(result);
    }

    if (mode === "application-kit") {
      if (!targetRole) {
        return res.status(400).json({ error: "A target role is required." });
      }
      const result = await generateStructured({
        systemInstruction:
          "You are CareerOS's Student Readiness Guide—NOT a resume template builder. Based ONLY on the student's real skills and projects, write: (1) a ready-to-use LinkedIn & GitHub student headline, (2) 3 plain-English talking points explaining what they learned or built, (3) a short intro note for LinkedIn or a mentor/team lead, and (4) 1 honest tip on what to prove first.",
        prompt: `Target Role: ${targetRole}
Student Brain Snapshot: ${JSON.stringify(stateSnapshot)}`,
        thinkingLevel: ThinkingLevel.LOW,
        responseSchema: APPLICATION_KIT_RESPONSE_SCHEMA,
      });
      return res.json(result);
    }

    if (!userMessage) {
      return res.status(400).json({ error: "Please enter a question or practice answer." });
    }

    const snapshotTrack = isRecord(stateSnapshot)
      ? sanitizeString(stateSnapshot.targetTrack, 120)
      : "";

    const reply = await generateTextReply({
      systemInstruction:
        "You are the connected AI Career Readiness Agent inside CareerOS. You know the student's exact projects, milestones, skills, and deadlines. Be concise, proactive, and honest. If they practice explaining their work, ask ONE sharp beginner-friendly question referencing their projects or skills and coach their answer constructively.",
      contents: `Student Full CareerOS Memory:
${JSON.stringify(stateSnapshot)}

Target Role Focus: ${targetRole || snapshotTrack || "First Internship"}

Conversation History:
${formatChatHistory(chatHistory, "Agent")}

Student's New Message: ${userMessage}`,
      fallback: "Let's review your next career step together.",
    });

    res.json({ reply });
  } catch (err) {
    sendApiError(res, err);
  }
});

// Block 7: The Brain (Proactive Weekly Action Plan & Companion Memory Synthesis)
careerCoachRouter.post("/brain-plan", async (req, res) => {
  if (!isRecord(req.body) || !isRecord(req.body.stateSnapshot)) {
    return res.status(400).json({ error: "CareerOS state snapshot is required." });
  }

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
      responseSchema: BRAIN_PLAN_RESPONSE_SCHEMA,
    });

    res.json(result);
  } catch (err) {
    sendApiError(res, err);
  }
});

// Block 8: Personal Career Guide Drawer
careerCoachRouter.post("/companion-chat", async (req, res) => {
  if (!isRecord(req.body) || !isRecord(req.body.stateSnapshot)) {
    return res.status(400).json({ error: "CareerOS state snapshot is required." });
  }

  const userMessage = sanitizeString(req.body.userMessage, 1500);
  if (!userMessage) {
    return res.status(400).json({ error: "Please enter a question for your Personal Career Guide." });
  }

  try {
    const { stateSnapshot, chatHistory } = req.body;
    const currentBlock = sanitizeString(req.body.currentBlock, 60) || "home";

    const reply = await generateTextReply({
      systemInstruction:
        "You are CareerOS's proactive Personal Career Guide—NOT a generic Q&A chatbot. Never give generic internet advice. Always ground your guidance in the student's name, stage, weekly hours, target track, skills, projects, and deadlines. Tell them clearly what to do next and which CareerOS tab to open (Discover, Roadmap, Learn & Build, Opportunities, or Career Agent).",
      contents: `Student Full CareerOS Memory:
${JSON.stringify(stateSnapshot)}

Student is currently viewing block: ${currentBlock}

Previous Conversation:
${formatChatHistory(chatHistory, "Companion")}

Student Question: ${userMessage}`,
      fallback: "Let's look at your next step in CareerOS.",
    });

    res.json({ reply });
  } catch (err) {
    sendApiError(res, err);
  }
});
