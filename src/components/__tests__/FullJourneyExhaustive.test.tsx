import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "../../App";

describe("CareerOS Exhaustive Button, Bar, Option & Error-Recovery Verification", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("verifies mobile sidebar controls, backdrop dismissals, HomeHub journey bars, and Discover-to-Roadmap flow", async () => {
    const user = userEvent.setup();
    render(<App />);

    // 1. Mobile sidebar menu open, Escape close, reopen & close button
    await user.click(screen.getByRole("button", { name: /Open menu/i }));
    expect(screen.getByRole("button", { name: /Close navigation menu/i })).toBeInTheDocument();
    await user.keyboard("{Escape}");

    await user.click(screen.getByRole("button", { name: /Open menu/i }));
    await user.click(screen.getByRole("button", { name: /Close navigation menu/i }));

    // 2. Sidebar profile trigger & backdrop close + Cancel button
    await user.click(screen.getByRole("button", { name: /Edit profile for Rohan Kulkarni/i }));
    const profileDialog = await screen.findByRole("dialog");
    await user.click(profileDialog); // backdrop click closes modal
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /My Profile/i }));
    await user.click(await screen.findByRole("button", { name: /^Cancel$/i }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    // 3. HomeHub Journey Map: inspect all 6 stage bars (00..05)
    await user.click(screen.getByRole("button", { name: /Student Journey Map/i }));
    for (const stageName of [
      /00.*Start Fresh/i,
      /01.*Find Fit/i,
      /02.*Learn Basics/i,
      /03.*Build Proof/i,
      /04.*Join Events/i,
      /05.*Career Ready/i,
    ]) {
      const stageBtn = screen.getByRole("button", { name: stageName });
      await user.click(stageBtn);
      expect(stageBtn).toHaveAttribute("aria-pressed", "true");
    }

    // Switch back to Weekly view & click "Do This Next" CTA -> goes to Discover
    await user.click(screen.getByRole("button", { name: /This Week's Plan/i }));
    await user.click(screen.getByRole("button", { name: /Go to Discover/i }));
    expect(await screen.findByText(/Find the right stream or career path/i)).toBeInTheDocument();

    // 4. Discover: custom text typing + Gemini 3-path discovery + Roadmap pick error & retry success
    const dreamTextarea = screen.getByLabelText(/What matters most to you in your future career/i);
    await user.clear(dreamTextarea);
    await user.type(dreamTextarea, "Building useful visual tools for students");

    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          summary: "Strong blend of visual design and logical curiosity.",
          clarityInsight: "Front-End UI fits photography + B.Tech CSE.",
          discoveredTraits: [{ trait: "Visual Logic", evidence: "Photography + HTML" }],
          recommendedTracks: [
            {
              id: "ui-dev",
              title: "Interactive UI & Frontend Track",
              fitReason: "Blends design instincts with coding.",
              dayInTheLife: "Design clean screens and bring them to life.",
              coreSkills: ["HTML/CSS", "React", "UI Accessibility"],
              entryRoles: ["Frontend Fellow", "UI Intern"],
              twoHourTestDrive: "Build a 3-card campus photo layout.",
            },
          ],
        }),
      } as Response)
      .mockResolvedValueOnce({
        ok: false,
        status: 503,
        json: async () => ({ error: "Roadmap builder warming up" }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          roadmapTitle: "Interactive UI Roadmap",
          plainEnglishOverview: "Includes product design alternative.",
          milestones: [
            {
              id: "ms-1",
              phase: "Clarity & Direction",
              stepNumber: 1,
              title: "Complete 2-hour UI test drive",
              simpleExplanation: "Test your interest fast.",
              concreteAction: "Build a single gallery screen.",
              deliverable: "1 responsive page",
              estimatedHours: 2,
              linkedBlock: "projects",
            },
          ],
        }),
      } as Response);

    await user.click(screen.getByRole("button", { name: /Get 3 Fitting Career Paths/i }));
    await waitFor(() => expect(screen.getByText("Interactive UI & Frontend Track")).toBeInTheDocument());

    await user.click(screen.getByRole("button", { name: /Pick Path & Build Roadmap/i }));
    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent(/Roadmap builder warming up/i)
    );

    await user.click(screen.getByRole("button", { name: /Selected · Rebuild Roadmap/i }));
    await waitFor(() => expect(screen.getByText("Interactive UI Roadmap")).toBeInTheDocument());

    // Brand logo button returns Home
    await user.click(screen.getByRole("button", { name: /^CareerOS$/i }));
    expect(screen.getByText(/Your path to/i)).toBeInTheDocument();
  });

  it("verifies LearnBuildHub tabs, Add Skill form, Projects statuses, GitHub sync/critique, Opportunities filters, JobAgent drills & CompanionDrawer", async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    render(<App />);
    const nav = screen.getByRole("navigation", { name: /Main Navigation/i });

    // Roadmap -> error refresh + Open Daily Plan link
    await user.click(within(nav).getByRole("button", { name: /Roadmap/i }));
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: async () => ({ error: "Roadmap error test" }),
    } as Response);
    await user.click(await screen.findByRole("button", { name: /Refresh Roadmap/i }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(/Roadmap error test/i));
    await user.click(screen.getByRole("button", { name: /Open Daily Plan/i }));

    // Learn & Build Hub: Add Skill form + error alert + sub-tab switch
    await user.type(await screen.findByLabelText(/New skill name/i), "Tailwind CSS");
    await user.selectOptions(screen.getByLabelText(/New skill proficiency/i), "Beginner");
    await user.click(screen.getByRole("button", { name: /^Add skill$/i }));
    expect(screen.getByText("Tailwind CSS")).toBeInTheDocument();

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: false,
      status: 503,
      json: async () => ({ error: "Learning plan paused" }),
    } as Response);
    await user.click(screen.getByRole("button", { name: /Refresh Skills & Courses/i }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(/Learning plan paused/i));

    // Switch to Projects & GitHub sub-tab inside LearnBuildHub
    await user.click(screen.getByRole("button", { name: /^Projects & GitHub \(/i }));

    // Projects error banner then generate a sample project so status toggles & README render
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce({
        ok: false,
        status: 503,
        json: async () => ({ error: "Projects generator busy" }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          projects: [
            {
              id: "proj-exh-1",
              tier: "Starter Stretch",
              title: "Campus Photo Grid",
              problemStatement: "Share student shots cleanly.",
              whyMatchedToYou: "Photography + HTML",
              techStack: ["React", "Tailwind"],
              estimatedDays: 3,
              githubRepoSlug: "campus-photo-grid",
              buildSteps: ["Build responsive grid"],
              readmeTemplate: "# Campus Photo Grid",
            },
          ],
        }),
      } as Response);

    await user.click(screen.getByRole("button", { name: /Get New Project Ideas/i }));
    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent(/Projects generator busy/i)
    );

    await user.click(screen.getByRole("button", { name: /Get New Project Ideas/i }));
    await waitFor(() => expect(screen.getByText("Campus Photo Grid")).toBeInTheDocument());

    // Project statuses: Idea / Building / Shipped
    await user.click(screen.getAllByRole("button", { name: "Shipped" })[0]);
    expect(screen.getAllByRole("button", { name: "Shipped" })[0]).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getAllByRole("button", { name: "Idea" })[0]);

    // Preview GitHub README button
    await user.click(screen.getAllByRole("button", { name: /Preview GitHub README/i })[0]);

    // GitHub sync error -> success -> critique error -> critique success
    const ghInput = screen.getByLabelText(/Public GitHub username/i);
    await user.clear(ghInput);
    await user.type(ghInput, "rohan-demo");

    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce({
        ok: false,
        status: 404,
        json: async () => ({ error: 'GitHub user "rohan-demo" was not found.' }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          profile: {
            login: "rohan-demo",
            name: "Rohan Demo",
            bio: "CSE Student",
            publicRepos: 3,
            followers: 5,
            avatarUrl: "https://avatars.githubusercontent.com/u/583231?v=4",
            htmlUrl: "https://github.com/rohan-demo",
          },
          repos: [
            {
              id: 101,
              name: "photo-grid-ui",
              description: "Responsive photography grid",
              language: "TypeScript",
              stars: 4,
              url: "https://github.com/rohan-demo/photo-grid-ui",
              updatedAt: "2026-01-01T00:00:00Z",
            },
          ],
        }),
      } as Response)
      .mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: async () => ({ error: "Critique temporarily offline" }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          overallVerdict: "Crisp 1st-year start with clean repository naming.",
          topRepoToPin: "photo-grid-ui",
          improvements: ["Add live Vercel/Netlify demo link", "Add 2 screenshots to README"],
        }),
      } as Response);

    await user.click(screen.getByRole("button", { name: /Sync GitHub/i }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(/not found/i));

    await user.click(screen.getByRole("button", { name: /Sync GitHub/i }));
    await waitFor(() => expect(screen.getByText("photo-grid-ui")).toBeInTheDocument());

    await user.click(screen.getByRole("button", { name: /Critique My GitHub Repos with Gemini/i }));
    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent(/Critique temporarily offline/i)
    );

    await user.click(screen.getByRole("button", { name: /Critique My GitHub Repos with Gemini/i }));
    await waitFor(() =>
      expect(screen.getByText(/Crisp 1st-year start/i)).toBeInTheDocument()
    );

    // Switch back to Skills & Free Courses sub-tab inside LearnBuildHub to verify toggle
    await user.click(screen.getByRole("button", { name: /Skills & Free Courses/i }));
    expect(screen.getByText(/Skill Gap Analysis/i)).toBeInTheDocument();

    // Opportunities: click every filter bar tab + verify empty Saved filter + error alert
    await user.click(within(nav).getByRole("button", { name: /Opportunities/i }));
    for (const tab of ["Hackathon", "Ideathon", "Scholarship", "Fellowship", "Saved", "All"] as const) {
      const btn = await screen.findByRole("button", { name: new RegExp(`^${tab}$`) });
      await user.click(btn);
      expect(btn).toHaveAttribute("aria-pressed", "true");
    }

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: false,
      status: 503,
      json: async () => ({ error: "Events search rate limited" }),
    } as Response);
    await user.click(screen.getByRole("button", { name: /Find Fresh Events/i }));
    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent(/Events search rate limited/i)
    );

    // Career Agent: quick drills + Do Next Step First navigation
    await user.click(within(nav).getByRole("button", { name: /Career Agent/i }));
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ reply: "Complete Step 1 and 1 visual layout project next." }),
    } as Response);

    await user.click(await screen.findByRole("button", { name: /Am I ready yet\?/i }));
    await user.click(screen.getByRole("button", { name: /Practice explaining my work/i }));
    await user.click(screen.getByRole("button", { name: /Spot my biggest gap/i }));
    await waitFor(() =>
      expect(screen.getAllByText(/Complete Step 1 and 1 visual layout project next/i).length).toBeGreaterThan(0)
    );

    // Career Guide Drawer: preset situation pill + backdrop close
    await user.click(screen.getByRole("button", { name: /Career Guide/i }));
    const drawer = await screen.findByRole("dialog");
    await user.click(
      within(drawer).getByRole("button", {
        name: /How do I mix basic coding, UI trends, and photography/i,
      })
    );
    await waitFor(() =>
      expect(within(drawer).getAllByText(/Complete Step 1/i).length).toBeGreaterThan(0)
    );
    await user.click(drawer); // backdrop close
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
