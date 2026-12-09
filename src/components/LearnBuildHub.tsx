import { useState } from "react";
import { LearnBlock } from "./LearnBlock";
import { ProjectsBlock } from "./ProjectsBlock";
import {
  CareerOSState,
  GitHubCritique,
  LearningPlanState,
  ProjectIdea,
  ProjectStatus,
  StudentSkill,
} from "../types/career";

interface LearnBuildHubProps {
  initialSubTab: "learn" | "projects";
  state: CareerOSState;
  onUpdateSkills: (skills: StudentSkill[]) => void;
  onReplaceLearningPlan: (plan: LearningPlanState) => void;
  onToggleDailyTask: (dayLabel: string) => void;
  onReplaceProjects: (projects: ProjectIdea[]) => void;
  onUpdateProjectStatus: (id: string, status: ProjectStatus) => void;
  onSetGitHubData: (data: CareerOSState["githubData"], username?: string) => void;
  onSetGitHubCritique: (critique: GitHubCritique | null) => void;
}

export function LearnBuildHub({
  initialSubTab,
  state,
  onUpdateSkills,
  onReplaceLearningPlan,
  onToggleDailyTask,
  onReplaceProjects,
  onUpdateProjectStatus,
  onSetGitHubData,
  onSetGitHubCritique,
}: LearnBuildHubProps) {
  const [subTab, setSubTab] = useState<"learn" | "projects">(initialSubTab);
  const [prevInitialTab, setPrevInitialTab] = useState(initialSubTab);

  if (prevInitialTab !== initialSubTab) {
    setPrevInitialTab(initialSubTab);
    setSubTab(initialSubTab);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-3">
        <div className="text-xs text-slate-600">
          <strong className="font-semibold text-slate-900">Learn & Build:</strong>{" "}
          First bridge key skills, then build a real project to prove it.
        </div>
        <div
          role="group"
          aria-label="Learn and build section"
          className="flex items-center gap-1 rounded-lg bg-slate-100 p-1"
        >
          <button
            type="button"
            onClick={() => setSubTab("learn")}
            aria-pressed={subTab === "learn"}
            className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              subTab === "learn"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Skills & Free Courses
          </button>
          <button
            type="button"
            onClick={() => setSubTab("projects")}
            aria-pressed={subTab === "projects"}
            className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              subTab === "projects"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Projects & GitHub ({state.projects.length})
          </button>
        </div>
      </div>

      {subTab === "learn" ? (
        <LearnBlock
          state={state}
          onUpdateSkills={onUpdateSkills}
          onReplaceLearningPlan={onReplaceLearningPlan}
          onToggleDailyTask={onToggleDailyTask}
        />
      ) : (
        <ProjectsBlock
          state={state}
          onReplaceProjects={onReplaceProjects}
          onUpdateProjectStatus={onUpdateProjectStatus}
          onSetGitHubData={onSetGitHubData}
          onSetGitHubCritique={onSetGitHubCritique}
        />
      )}
    </div>
  );
}
