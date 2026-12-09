import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import App from "../../App";
import { ErrorBoundary } from "../ErrorBoundary";
import { safeHttpUrl } from "../../lib/url";

function ThrowingComponent(): never {
  throw new Error("Simulated component crash");
}

describe("CareerOS comprehensive interactions, error recovery, and accessibility", () => {
  it("sanitizes untrusted external URLs and provides ErrorBoundary crash recovery", async () => {
    expect(safeHttpUrl("https://react.dev")).toBe("https://react.dev/");
    expect(safeHttpUrl("http://example.com")).toBe("http://example.com/");
    expect(safeHttpUrl("javascript:alert(1)")).toBe("#");
    expect(safeHttpUrl("not a url")).toBe("#");
    expect(safeHttpUrl(undefined)).toBe("#");

    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const user = userEvent.setup();
    const { rerender } = render(
      <ErrorBoundary>
        <ThrowingComponent />
      </ErrorBoundary>
    );

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByText(/Simulated component crash/i)).toBeInTheDocument();

    rerender(
      <ErrorBoundary>
        <div>Healthy child</div>
      </ErrorBoundary>
    );
    await user.click(screen.getByRole("button", { name: /Restore CareerOS/i }));
    expect(screen.getByText("Healthy child")).toBeInTheDocument();
    spy.mockRestore();
  });

  it("supports skip link, active nav aria-current, Journey stage navigation, weekly refresh, and error alerts", async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          companionMessage: "Refreshed guidance for Rohan!",
          currentStageTitle: "Stage 0 Explorer",
          nextStageUnlockCondition: "Pick 1 path in Discover",
          rightNowAction: {
            title: "Run 10 Discover Questions",
            reason: "Find clarity",
            estimatedMinutes: 3,
            targetBlock: "discover",
          },
          proactiveNudges: [
            { kind: "Tip", message: "Check Discover first.", targetBlock: "discover" },
          ],
          weeklyPlan: [
            {
              id: "w-new",
              day: "Sat",
              task: "Complete 2-hour UI test drive",
              outcome: "First wireframe",
              minutes: 45,
              linkedBlock: "projects",
            },
          ],
        }),
      } as Response)
      .mockResolvedValueOnce({
        ok: false,
        status: 503,
        json: async () => ({ error: "Temporary Gemini delay" }),
      } as Response);

    render(<App />);
    expect(screen.getByRole("link", { name: /Skip to main content/i })).toHaveAttribute(
      "href",
      "#main-content"
    );

    const nav = screen.getByRole("navigation", { name: /Main Navigation/i });
    expect(within(nav).getByRole("button", { name: /My Home/i })).toHaveAttribute(
      "aria-current",
      "page"
    );

    // Refresh Weekly Plan success then error alert
    await user.click(screen.getByRole("button", { name: /Refresh Weekly Plan/i }));
    await waitFor(() =>
      expect(screen.getByText(/Complete 2-hour UI test drive/i)).toBeInTheDocument()
    );
    await user.click(screen.getByRole("button", { name: /Refresh Weekly Plan/i }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(/Temporary Gemini delay/i));

    // Journey Map stage selection + navigation
    await user.click(screen.getByRole("button", { name: /Student Journey Map/i }));
    const buildProofStage = screen.getByRole("button", { name: /03.*Build Proof/i });
    await user.click(buildProofStage);
    expect(buildProofStage).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: /Open Projects/i }));
    expect(await screen.findByText(/Public GitHub Portfolio Sync/i)).toBeInTheDocument();
  });

  it("supports Roadmap filtering, step toggles, and refresh; Learn skill edits & daily toggles; Projects status & copy", async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input);
      if (url === "/api/career/roadmap") {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            roadmapTitle: "Updated Student Roadmap",
            plainEnglishOverview: "Includes product design pivot.",
            milestones: [
              {
                id: "ms-new-1",
                phase: "Core Foundations",
                stepNumber: 1,
                title: "Build 1 responsive layout",
                simpleExplanation: "Practice layout.",
                concreteAction: "Code a 3-card photo showcase.",
                deliverable: "Live preview",
                estimatedHours: 3,
                linkedBlock: "learn",
              },
            ],
          }),
        } as Response;
      }
      if (url === "/api/career/learning-plan") {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            gapSummary: "Learn Flexbox.",
            skillGaps: [
              {
                skill: "CSS Layout",
                currentLevel: "Beginner",
                targetLevel: "Intermediate",
                priority: "High",
                whyNeeded: "Needed for UI projects.",
                practiceExercise: "Build a 3-card grid.",
              },
            ],
            dailyPlan: [
              {
                dayLabel: "Day 1",
                focusTopic: "Grid Basics",
                durationMinutes: 45,
                task: "Create gallery grid",
                outputCheck: "Mobile responsive",
              },
            ],
            researchSummary: "Start with MDN CSS Grid.",
            researchSources: [{ title: "MDN", url: "https://developer.mozilla.org" }],
          }),
        } as Response;
      }
      if (url === "/api/career/projects") {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            projects: [
              {
                id: "proj-test-1",
                tier: "Starter Stretch",
                title: "LensVault Showcase",
                problemStatement: "Organize student photography.",
                whyMatchedToYou: "Photography + HTML",
                techStack: ["React", "Tailwind"],
                estimatedDays: 4,
                githubRepoSlug: "lensvault",
                buildSteps: ["Build grid"],
                readmeTemplate: "# LensVault",
              },
            ],
          }),
        } as Response;
      }
      return { ok: true, status: 200, json: async () => ({}) } as Response;
    });

    render(<App />);
    const nav = screen.getByRole("navigation", { name: /Main Navigation/i });

    // Roadmap interactions
    await user.click(within(nav).getByRole("button", { name: /Roadmap/i }));
    const phaseBtn = await screen.findByRole("button", { name: /Phase 1/i });
    await user.click(phaseBtn);
    expect(phaseBtn).toHaveAttribute("aria-pressed", "true");
    await user.click(phaseBtn); // clear filter

    const step1Toggle = screen.getByRole("button", { name: /Mark step 1 done/i });
    await user.click(step1Toggle);
    expect(step1Toggle).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: /Refresh Roadmap/i }));
    await waitFor(() => expect(screen.getByText("Updated Student Roadmap")).toBeInTheDocument());

    // Learn & Build skill proficiency change, remove, generate plan, and daily toggle
    await user.click(within(nav).getByRole("button", { name: /Learn & Build/i }));
    const codingSelect = await screen.findByLabelText(/Proficiency for Basic Coding/i);
    await user.selectOptions(codingSelect, "Intermediate");
    expect((codingSelect as HTMLSelectElement).value).toBe("Intermediate");

    await user.click(screen.getByRole("button", { name: /Remove Tech & AI Product Trends/i }));
    expect(screen.queryByText("Tech & AI Product Trends")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Refresh Skills & Courses/i }));
    const day1Toggle = await screen.findByRole("button", { name: /Toggle Day 1/i });
    await user.click(day1Toggle);
    expect(day1Toggle).toHaveAttribute("aria-pressed", "true");

    // Projects generate, status toggles, and copy README
    await user.click(screen.getByRole("button", { name: /^Projects & GitHub \(/i }));
    await user.click(screen.getByRole("button", { name: /Get New Project Ideas/i }));
    await waitFor(() => expect(screen.getByText("LensVault Showcase")).toBeInTheDocument());

    const buildingBtns = screen.getAllByRole("button", { name: "Building" });
    await user.click(buildingBtns[0]);
    expect(buildingBtns[0]).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: /Copy Markdown/i }));
    await waitFor(() => expect(screen.getByText("Copied")).toBeInTheDocument());
  });

  it("supports Opportunities filters/flags/discovery and ProfileModal editing & Escape dismissal", async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({
        opportunities: [
          {
            id: "opp-fresh-1",
            title: "Google Developer Student Ideathon",
            category: "Ideathon",
            organizer: "GDSC",
            deadlineIso: "2028-08-20",
            locationOrFormat: "Remote",
            reward: "Swag & Mentorship",
            whyFit: "Great for 1st-year builders",
            prepTip: "Show 1 clean UI screen",
            url: "https://developers.google.com",
          },
        ],
        sources: [],
      }),
    } as Response);

    render(<App />);
    const nav = screen.getByRole("navigation", { name: /Main Navigation/i });

    // Opportunities remind/save/apply + fresh discovery + empty filter
    await user.click(within(nav).getByRole("button", { name: /Opportunities/i }));
    await user.click((await screen.findAllByRole("button", { name: "Remind" }))[0]);
    await user.click(screen.getAllByRole("button", { name: "Save" })[0]);
    await user.click(screen.getAllByRole("button", { name: "Mark Applied" })[0]);

    await user.click(screen.getByRole("button", { name: /Find Fresh Events/i }));
    await waitFor(() =>
      expect(screen.getByText("Google Developer Student Ideathon")).toBeInTheDocument()
    );

    await user.click(screen.getAllByRole("button", { name: "Saved" })[0]);
    expect(screen.getAllByRole("button", { name: "Saved" }).length).toBeGreaterThan(0);

    // ProfileModal edit all fields, save, and Escape dismissal
    await user.click(screen.getByRole("button", { name: /My Profile/i }));
    const nameInput = await screen.findByLabelText(/Student Name/i);
    await user.clear(nameInput);
    await user.type(nameInput, "Rohan K.");
    await user.selectOptions(screen.getByLabelText(/Academic Stage/i), "1st Year B.Tech CSE");
    await user.clear(screen.getByLabelText(/Stream \/ Major/i));
    await user.type(screen.getByLabelText(/Stream \/ Major/i), "CSE & UI");
    await user.clear(screen.getByLabelText(/Location \/ Region/i));
    await user.type(screen.getByLabelText(/Location \/ Region/i), "Mumbai / Remote");
    fireEvent.change(screen.getByLabelText(/Available Study Hours/i), {
      target: { value: "10" },
    });
    await user.type(screen.getByLabelText(/GitHub Username/i), "rohan-ui");
    await user.click(screen.getByRole("button", { name: /Save Student Memory/i }));
    expect(screen.getAllByText(/Rohan K\./i).length).toBeGreaterThan(0);

    await user.click(screen.getByRole("button", { name: /My Profile/i }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    // Career Agent chat input, quick prompts, and readiness error alert
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: false,
      status: 503,
      json: async () => ({ error: "Readiness check paused briefly" }),
    } as Response);
    await user.click(within(nav).getByRole("button", { name: /Career Agent/i }));
    await user.click(await screen.findByRole("button", { name: /Check Readiness & Next Paths/i }));
    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent(/Readiness check paused briefly/i)
    );

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ reply: "Great start—focus on 1 visual web project next." }),
    } as Response);
    const agentInput = screen.getByLabelText(/Practice your answer or ask Career Agent/i);
    await user.type(agentInput, "Should I build a photo grid first?");
    await user.click(screen.getByRole("button", { name: /Send reply to Career Agent/i }));
    await waitFor(() =>
      expect(screen.getByText(/focus on 1 visual web project next/i)).toBeInTheDocument()
    );

    // JobAgent readiness refresh, application kit generation & copy
    vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          readinessSummary: "Solid momentum for 1st year.",
          readinessStageLabel: "Stage 1 Explorer",
          matches: [
            {
              id: "role-ui-1",
              roleTitle: "Frontend Student Fellow",
              companyType: "Open Source Fellowship",
              matchLevel: "Growing Toward",
              whyYouMatch: "Strong visual eye and HTML basics",
              missingBeforeApplying: "Ship 1 interactive React UI",
              tailoredPitch: "I design accessible web layouts.",
              recommendedProjectToHighlight: "LensVault",
            },
          ],
        }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          headline: "1st-Year CSE | Visual UI & Frontend Builder",
          resumeBullets: ["Built accessible student portfolio layout"],
          outreachMessage: "Hello mentor, sharing my first UI build.",
          recruiterScreeningTip: "Include live screenshots in README.",
        }),
      } as Response);

    await user.click(screen.getByRole("button", { name: /Check Readiness & Next Paths/i }));
    await waitFor(() =>
      expect(screen.getAllByText("Frontend Student Fellow").length).toBeGreaterThan(0)
    );
    await user.click(screen.getByRole("button", { name: /How to Explain My Work/i }));
    await waitFor(() =>
      expect(screen.getByText(/1st-Year CSE \| Visual UI & Frontend Builder/i)).toBeInTheDocument()
    );
    await user.click(screen.getByRole("button", { name: /Copy Notes/i }));
    await waitFor(() => expect(screen.getByText("Copied")).toBeInTheDocument());

    // Career Guide open, Tab/Shift+Tab focus trap, Escape close, reopen, custom question error, and jump to next step
    await user.click(screen.getByRole("button", { name: /Career Guide/i }));
    const initialDrawer = await screen.findByRole("dialog");
    const closeGuideBtn = within(initialDrawer).getByRole("button", {
      name: /Close career guide drawer/i,
    });
    const guideInput = within(initialDrawer).getByLabelText(/Ask your personal career guide/i);
    closeGuideBtn.focus();
    await user.tab({ shift: true });
    expect(guideInput).toHaveFocus();
    await user.tab();
    expect(closeGuideBtn).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Career Guide/i }));
    const drawer = await screen.findByRole("dialog");

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: async () => ({ error: "Guide temporarily busy" }),
    } as Response);
    await user.type(
      within(drawer).getByLabelText(/Ask your personal career guide/i),
      "What next?"
    );
    await user.click(within(drawer).getByRole("button", { name: /Ask personal career guide/i }));
    await waitFor(() =>
      expect(within(drawer).getByRole("alert")).toHaveTextContent(/Guide temporarily busy/i)
    );

    await user.click(within(drawer).getByRole("button", { name: /^Open$/i }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    // Discover tap chip and error banner handling
    await user.click(within(nav).getByRole("button", { name: /Discover/i }));
    await user.click(await screen.findByRole("button", { name: "Mathematics & Logic" }));
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: false,
      status: 503,
      json: async () => ({ error: "Discovery service cooling down" }),
    } as Response);
    await user.click(screen.getByRole("button", { name: /Get 3 Fitting Career Paths/i }));
    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent(/Discovery service cooling down/i)
    );
  });
});

