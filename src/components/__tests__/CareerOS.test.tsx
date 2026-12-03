import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import App from "../../App";

describe("CareerOS end-to-end UI flows", () => {
  it("loads directly onto Rohan Kulkarni with zero login walls and interactive weekly/journey views", async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getAllByText(/Rohan Kulkarni/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Stage 0 of 5/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /sign in|log in/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Student Journey Map/i }));
    expect(screen.getAllByText("Start Fresh").length).toBeGreaterThan(0);
    expect(screen.getByText("Career Ready")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /This Week's Plan/i }));
    const firstTaskToggle = screen.getByRole("button", {
      name: /Toggle Answer 10 quick questions in Discover/i,
    });
    await user.click(firstTaskToggle);
    expect(screen.getByRole("button", { name: /This Week's Plan \(1\/3\)/i })).toBeInTheDocument();
  });

  it("supports Discovery 10-question submission and auto-building a custom Roadmap", async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input);
      if (url === "/api/career/discover") {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            summary: "You blend coding curiosity with strong visual taste.",
            clarityInsight: "Focus on one 30-day UI track first.",
            discoveredTraits: [
              { trait: "Visual Builder", evidence: "Photography and UI teardown interest" },
            ],
            recommendedTracks: [
              {
                id: "ui-dev",
                title: "Front-End UI Developer",
                fitReason: "Blends HTML/Python basics with visual design.",
                dayInTheLife: "Build responsive React interfaces.",
                coreSkills: ["HTML & CSS", "TypeScript", "React"],
                entryRoles: ["UI Engineering Intern"],
                twoHourTestDrive: "Redesign a college event schedule card.",
              },
            ],
          }),
        } as Response;
      }
      if (url === "/api/career/roadmap") {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            roadmapTitle: "30-Day Front-End UI Starter Path",
            plainEnglishOverview: "Includes React foundations or Product Design pivot.",
            milestones: [
              {
                id: "m-1",
                phase: "Clarity & Direction",
                stepNumber: 1,
                title: "Sketch 1 clean UI screen",
                simpleExplanation: "Start small.",
                concreteAction: "Draw a 1-page layout.",
                deliverable: "Wireframe",
                estimatedHours: 2,
                linkedBlock: "learn",
              },
            ],
          }),
        } as Response;
      }
      return { ok: true, status: 200, json: async () => ({}) } as Response;
    });

    render(<App />);
    const nav = screen.getByRole("navigation", { name: /Main Navigation/i });
    await user.click(within(nav).getByRole("button", { name: /Discover/i }));

    expect(await screen.findByText(/10 Quick Discovery Questions/i)).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: /Get 3 Fitting Career Paths with Gemini/i })
    );

    await waitFor(() => {
      expect(screen.getByText("Front-End UI Developer")).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: /Pick Path & Build Roadmap/i }));

    await waitFor(() => {
      expect(screen.getByText("30-Day Front-End UI Starter Path")).toBeInTheDocument();
      expect(screen.getByText(/Skills, Courses & Certifications This Month/i)).toBeInTheDocument();
    });
  });

  it("supports Learn & Build skills, Opportunities filters, Career Agent, Profile reset, and Career Guide drawer", async () => {
    const user = userEvent.setup();
    render(<App />);
    const nav = screen.getByRole("navigation", { name: /Main Navigation/i });

    // Learn & Build
    await user.click(within(nav).getByRole("button", { name: /Learn & Build/i }));
    await user.type(await screen.findByPlaceholderText(/Add skill/i), "Figma");
    await user.click(screen.getByRole("button", { name: /Add skill/i }));
    expect(screen.getByText("Figma")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^Projects & GitHub \(/i }));
    expect(await screen.findByText(/Public GitHub Portfolio Sync/i)).toBeInTheDocument();

    // Opportunities including Fellowship filter
    await user.click(within(nav).getByRole("button", { name: /Opportunities/i }));
    await user.click(await screen.findByRole("button", { name: "Fellowship" }));
    expect(screen.getByText(/Campus Open-Source & Product Design Fellowship/i)).toBeInTheDocument();

    // Career Agent student-guide view
    await user.click(within(nav).getByRole("button", { name: /Career Agent/i }));
    expect(await screen.findByText(/Student Readiness & Career Guide/i)).toBeInTheDocument();
    expect(screen.getByText(/Built for students, not job seekers/i)).toBeInTheDocument();

    // Career Guide drawer
    await user.click(screen.getByRole("button", { name: /Career Guide/i }));
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Close career guide drawer/i }));

    // My Profile modal accessibility & Reset
    await user.click(screen.getByRole("button", { name: /My Profile/i }));
    const profileDialog = await screen.findByRole("dialog");
    expect(profileDialog).toBeInTheDocument();
    await user.click(within(profileDialog).getByRole("button", { name: /Reset Local Data/i }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("handles learning plans, project blueprints, GitHub critique, Career Agent readiness, and Career Guide replies", async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      const url = String(input);
      if (url === "/api/career/learning-plan") {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            gapSummary: "Start with CSS Grid and JS events.",
            skillGaps: [
              {
                skill: "CSS Grid",
                currentLevel: "Beginner",
                targetLevel: "Intermediate",
                priority: "High",
                whyNeeded: "Used in visual portfolios.",
                practiceExercise: "Build a 3-column photo grid.",
              },
            ],
            dailyPlan: [
              {
                dayLabel: "Day 1",
                focusTopic: "Responsive Grid",
                durationMinutes: 45,
                task: "Create photo gallery layout",
                outputCheck: "Zero horizontal scroll on mobile",
              },
            ],
            researchSummary: "Start with MDN CSS Layout Guide.",
            researchSources: [{ title: "MDN CSS Grid", url: "https://developer.mozilla.org" }],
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
                id: "proj-1",
                tier: "Starter Stretch",
                title: "LensVault Photo Showcase",
                problemStatement: "Organize student photography shoots cleanly.",
                whyMatchedToYou: "Combines photography & CSS basics.",
                techStack: ["React", "Tailwind"],
                estimatedDays: 5,
                githubRepoSlug: "lensvault-showcase",
                buildSteps: ["Build gallery grid", "Deploy live"],
                readmeTemplate: "# LensVault",
              },
            ],
          }),
        } as Response;
      }
      if (url.startsWith("/api/github/")) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            profile: {
              login: "octocat",
              name: "The Octocat",
              bio: "Demo",
              publicRepos: 4,
              followers: 10,
              avatarUrl: "https://example.com/a.png",
              htmlUrl: "https://github.com/octocat",
            },
            repos: [
              {
                id: 1,
                name: "Spoon-Knife",
                description: "Starter repo",
                language: "HTML",
                stars: 12,
                url: "https://github.com/octocat/Spoon-Knife",
                updatedAt: "2026-12-01T00:00:00Z",
              },
            ],
          }),
        } as Response;
      }
      if (url === "/api/career/github-critique") {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            overallVerdict: "Clean start—add live demo links.",
            topRepoToPin: "Spoon-Knife",
            improvements: ["Add screenshots to README.md"],
          }),
        } as Response;
      }
      if (url === "/api/career/job-agent") {
        const body = JSON.parse(String(init?.body || "{}"));
        if (body.mode === "match-roles") {
          return {
            ok: true,
            status: 200,
            json: async () => ({
              readinessSummary: "Build 1 starter gallery first.",
              readinessStageLabel: "Stage 1 · Early Explorer",
              matches: [
                {
                  id: "m-1",
                  roleTitle: "Frontend Design Fellowship",
                  companyType: "Student Cohort",
                  matchLevel: "Growing Toward",
                  whyYouMatch: "Strong visual eye",
                  missingBeforeApplying: "Complete 1 web gallery project",
                  tailoredPitch: "I blend photography taste with clean UI code.",
                  recommendedProjectToHighlight: "LensVault Photo Showcase",
                },
              ],
            }),
          } as Response;
        }
        if (body.mode === "application-kit") {
          return {
            ok: true,
            status: 200,
            json: async () => ({
              headline: "1st Year CSE | Visual UI & Tech Explorer",
              resumeBullets: ["Built LensVault responsive photo showcase"],
              outreachMessage: "Hi, I would love feedback on my first UI project.",
              recruiterScreeningTip: "Pin your live demo at the top of your README.",
            }),
          } as Response;
        }
        return {
          ok: true,
          status: 200,
          json: async () => ({ reply: "Finish your 5-day CSS Grid routine before applying." }),
        } as Response;
      }
      if (url === "/api/career/companion-chat") {
        return {
          ok: true,
          status: 200,
          json: async () => ({ reply: "Start with Discover, then build LensVault." }),
        } as Response;
      }
      return { ok: true, status: 200, json: async () => ({}) } as Response;
    });

    render(<App />);
    const nav = screen.getByRole("navigation", { name: /Main Navigation/i });

    // Learn Plan + Projects + GitHub
    await user.click(within(nav).getByRole("button", { name: /Learn & Build/i }));
    await user.click(await screen.findByRole("button", { name: /Refresh Skills & Courses/i }));
    await waitFor(() => expect(screen.getByText("CSS Grid")).toBeInTheDocument());

    await user.click(screen.getByRole("button", { name: /^Projects & GitHub \(/i }));
    await user.click(await screen.findByRole("button", { name: /Get New Project Ideas/i }));
    await waitFor(() => expect(screen.getByText("LensVault Photo Showcase")).toBeInTheDocument());

    await user.click(screen.getByRole("button", { name: /Sync GitHub/i }));
    await waitFor(() => expect(screen.getByText("The Octocat")).toBeInTheDocument());
    await user.click(screen.getByRole("button", { name: /Critique My GitHub Repos/i }));
    await waitFor(() =>
      expect(screen.getByText(/Clean start—add live demo links/i)).toBeInTheDocument()
    );

    // Career Agent readiness + pitch + practice
    await user.click(within(nav).getByRole("button", { name: /Career Agent/i }));
    await user.click(await screen.findByRole("button", { name: /Check Readiness & Next Paths/i }));
    await waitFor(() =>
      expect(screen.getAllByText("Frontend Design Fellowship").length).toBeGreaterThan(0)
    );

    await user.click(screen.getByRole("button", { name: /How to Explain My Work/i }));
    await waitFor(() =>
      expect(screen.getByText(/1st Year CSE \| Visual UI & Tech Explorer/i)).toBeInTheDocument()
    );

    await user.click(screen.getByRole("button", { name: /Am I ready yet\?/i }));
    await waitFor(() =>
      expect(screen.getByText(/Finish your 5-day CSS Grid routine/i)).toBeInTheDocument()
    );

    // Career Guide drawer situation
    await user.click(screen.getByRole("button", { name: /Career Guide/i }));
    await user.click(
      await screen.findByRole("button", {
        name: /How do I mix basic coding, UI trends, and photography/i,
      })
    );
    await waitFor(() =>
      expect(screen.getByText(/Start with Discover, then build LensVault/i)).toBeInTheDocument()
    );
  });
});

